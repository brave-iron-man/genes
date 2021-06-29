import React, { Component } from "react";
import Highcharts from "highcharts";
import highchartsMore from "highcharts/highcharts-more";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Slider,
  InputNumber
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  fontsize_list,
  font_list
} from "../../utils/tableMethods";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  ThemeSet,
  XaxisSet
} from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import $ from "jquery";
import "../../style/barplot";
import "../../style/InteStripBarplot";

highchartsMore(Highcharts);
const { Option } = Select;
let lineShapeArr = [
  {
    value: "Solid",
    name: (
      <img
        src={require("../../image/straigh_line.png")}
        style={{ width: 160 }}
      />
    )
  },
  {
    value: "ShortDash",
    name: (
      <img
        src={require("../../image/short_straight_line.png")}
        style={{ width: 160 }}
      />
    )
  },
  {
    value: "Dot",
    name: <img src={require("../../image/point.png")} style={{ width: 160 }} />
  },
  {
    value: "DashDot",
    name: (
      <img src={require("../../image/dash_dot.png")} style={{ width: 160 }} />
    )
  },
  {
    value: "LongDashDot",
    name: (
      <img src={require("../../image/long_dash.png")} style={{ width: 160 }} />
    )
  }
];

class RadarChart extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: -1,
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
      graphState: false,
      themeState: false,
      xaxisState: false,
      chartParam: {
        color_name: "first_color",
        add_top: true,
        add_legend: true,
        x_label: true,
        area_color: true,
        amount_number: 8,
        line_style: "Solid",
        opacity_scale: 0.5
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      width: 0,
      height: 0,
      plot_data: {},
      category_color: [],
      modalVisible: false
    };
    this.chartOpen = false;
    this.timeOut = null;
    this.Highcharts = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("RadarChart")) {
      var plot = JSON.parse(storageFn("RadarChart"));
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
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    this.chartOpen = true;
    let { chartParam, themeParam, xaxisParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam
    };

    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          plot_data = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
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
            plot_data: plot_data,
            isFontweight: true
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
    const { plot_data, chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          plot_data.series.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartParam.color_name][index];
            obj["name"] = item.name;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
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

        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.9
          },
          () => {
            this.createRadarChart();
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
    storageDel("tab");
    storageDel("RadarChart");
    clearTimeout(this.timeOut);
  }

  createRadarChart = () => {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      plot_data,
      category_color
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    Highcharts.setOptions({
      colors: colors //valueArr[chartParam.color_name]
    });
    this.Highcharts = Highcharts.chart("container", {
      chart: {
        polar: true,
        type: chartParam.area_color ? "area" : "line"
      },
      pane: { size: "80%" },
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      },
      credits: {
        enabled: false
      },
      exporting: {
        enabled: false
      },
      xAxis: {
        categories: plot_data.categories,
        tickmarkPlacement: "on",
        lineWidth: 0,
        gridLineColor: "#999999",
        labels: {
          enabled: chartParam.x_label,
          style: {
            color: xaxisParam.x_text_color,
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font
          }
        }
      },
      yAxis: {
        gridLineInterpolation: "polygon",
        lineWidth: 0,
        min: 0,
        tickAmount: chartParam.amount_number,
        gridLineColor: "#999999"
      },
      tooltip: {
        shared: false,
        pointFormat:
          '<span style="color:{series.color}">{series.name}: <b>{point.y:,.0f}</b><br/>'
      },
      legend: {
        align: "right",
        verticalAlign: "top",
        y: 100,
        layout: "vertical",
        enabled: chartParam.add_legend
      },
      plotOptions: {
        series: {
          dashStyle: chartParam.line_style,
          fillOpacity: chartParam.opacity_scale,
          pointPlacement: "on",
          marker: {
            enabled: chartParam.add_top
          }
        }
      },
      series: plot_data.series
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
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

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  diagramFn = name => {
    if (!storageFn("token") || !this.chartOpen) return;
    const { graphState, themeState, xaxisState } = this.state;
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
    }
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.updateFn();
    this.Highcharts.update({
      plotOptions: {
        series: {
          fillOpacity: chartParam.opacity_scale,
          pointPlacement: "on",
          marker: {
            enabled: chartParam.add_top
          }
        }
      }
    });
  };

  formValueChange = (value, name, param) => {
    const { chartParam, themeParam, xaxisParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.createRadarChart();
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
      this.updateThemeMethod(themeParam);
    } else {
      xaxisParam[name] = value;
      this.updateXaxisMethod(xaxisParam);
    }

    if (name == "amount_number") {
      this.Highcharts.update({
        yAxis: {
          tickAmount: chartParam.amount_number
        }
      });
    }
    if (name == "line_style") {
      this.Highcharts.update({
        plotOptions: {
          series: {
            dashStyle: chartParam.line_style,
            fillOpacity: chartParam.opacity_scale,
            pointPlacement: "on",
            marker: {
              enabled: chartParam.add_top
            }
          }
        }
      });
    }
    this.setState({
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam
    });
    this.updateFn();
  };

  updateXaxisMethod = xaxisParam => {
    this.Highcharts.update({
      xAxis: {
        labels: {
          style: {
            color: xaxisParam.x_text_color,
            fontSize: xaxisParam.x_text_size,
            fontFamily: xaxisParam.x_text_font
          }
        }
      }
    });
  };
  updateThemeMethod = themeParam => {
    this.Highcharts.update({
      title: {
        text: themeParam.main_title,
        style: {
          color: themeParam.main_title_color,
          fontSize: themeParam.main_title_size,
          fontFamily: themeParam.main_title_font
        }
      }
    });
  };

  plotStyleFn = (value, name) => {
    const { chartParam, xaxisParam } = this.state;
    chartParam[name] = value;
    if (name == "add_legend") {
      this.Highcharts.update({
        legend: {
          align: "right",
          verticalAlign: "top",
          y: 100,
          layout: "vertical",
          enabled: chartParam.add_legend
        }
      });
    } else if (name == "x_label") {
      this.Highcharts.update({
        xAxis: {
          labels: {
            enabled: value,
            style: {
              color: xaxisParam.x_text_color,
              fontSize: xaxisParam.x_text_size,
              fontFamily: xaxisParam.x_text_font
            }
          }
        }
      });
    } else if (name == "area_color") {
      this.Highcharts.update({
        chart: {
          polar: true,
          type: value ? "area" : "line"
        }
      });
    } else {
      this.Highcharts.update({
        plotOptions: {
          series: {
            fillOpacity: chartParam.opacity_scale,
            pointPlacement: "on",
            marker: {
              enabled: chartParam.add_top
            }
          }
        }
      });
    }
    this.setState({
      chartParam: chartParam
    });
    this.updateFn();
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
  };

  fixColor = val => {
    const { themeParam, chartParam, xaxisParam } = this.state;
    if (val == ".chartparamcolor-up") {
      return colorPrefix(chartParam.up_color);
    } else if (val == ".theme-color") {
      return colorPrefix(themeParam.main_title_color);
    } else {
      return colorPrefix(xaxisParam.x_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { themeParam, xaxisParam } = this.state;
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
          this.updateThemeMethod(themeParam);
        } else {
          xaxisParam.x_text_color = "#" + hex;
          this.updateXaxisMethod(xaxisParam);
        }

        this.setState({
          themeParam: themeParam,
          xaxisParam: xaxisParam
        });
        this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn();
    this.setState({
      submitState: 2,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.chartOpen = true;
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            project_id: res.data.project_id,
            plot_data: res.data.plot_data.plot_data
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
    const { chartParam, themeParam, xaxisParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, themeParam, xaxisParam);
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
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

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteRadar").then(res => {
      if (res.data.code === 2000) {
        const plot_data = res.data.json.plot_data;
        const data = res.data.data;
        const dataSource = dataReorganization(
          data.show_data.length > 51
            ? data.show_data.slice(0, 51)
            : data.show_data
        );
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
    });
  };

  paramsFn = () => {
    const { chartParam, themeParam, xaxisParam, plot_file_path } = this.state;
    const plot_param = Object.assign({}, chartParam, themeParam, xaxisParam);
    let params = {};
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteRadar";
    return params;
  };

  saveArg = () => {
    const { chartParam, themeParam, xaxisParam } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        themeParam: themeParam,
        xaxisParam: xaxisParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        themeState: stateValue.themeState,
        xaxisState: stateValue.xaxisState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id,
        plot_data: stateValue.plot_data,
        plot_file_path: stateValue.plot_file_path
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("RadarChart", JSON.stringify(plotparams));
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
      prefix: "雷达图",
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
      category_color,
      modalVisible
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
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              title="交互雷达图"
              helpTitle="查看帮助"
            />
            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{ position: "relative" }}
            >
              <div className="menu-down-container">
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
                id="container"
                style={{
                  width: this.state.width,
                  height: this.state.height,
                  marginTop: "20px"
                }}
              ></div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
              tab={tab}
              downloadUrl={this.state.downloadUrl}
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表样式
                    </div>
                    <div
                      className="chart-style-item2"
                      style={{ width: "100px" }}
                    >
                      <Checkbox
                        checked={chartParam.add_top}
                        onChange={e =>
                          this.plotStyleFn(e.target.checked, "add_top")
                        }
                      >
                        <span className="check-val">顶点</span>
                      </Checkbox>
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.add_legend}
                        onChange={e =>
                          this.plotStyleFn(e.target.checked, "add_legend")
                        }
                      >
                        <span className="check-val">图例</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{
                      borderBottom: "none",
                      position: "relative",
                      top: "-15px"
                    }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2"
                      style={{ width: "100px" }}
                    >
                      <Checkbox
                        checked={chartParam.x_label}
                        onChange={e =>
                          this.plotStyleFn(e.target.checked, "x_label")
                        }
                      >
                        <span className="check-val">水平标签</span>
                      </Checkbox>
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.area_color}
                        onChange={e =>
                          this.plotStyleFn(e.target.checked, "area_color")
                        }
                      >
                        <span className="check-val">区域着色</span>
                      </Checkbox>
                    </div>
                  </div>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      水平线数目
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={chartParam.amount_number}
                        min={2}
                        onChange={e =>
                          this.formValueChange(e, "amount_number", "chartParam")
                        }
                        type="number"
                        className="caption-item2"
                        style={{ width: "220px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      线条样式
                    </div>
                    <Select
                      value={chartParam.line_style}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "line_style", "chartParam")
                      }
                    >
                      {lineShapeArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      填充透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={chartParam.opacity_scale}
                        onChange={value =>
                          this.transparencyChange(value, "opacity_scale")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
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
                  isTag={true}
                />
                <ItemListContainer tips={this.state.xaxisState}>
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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default RadarChart;
