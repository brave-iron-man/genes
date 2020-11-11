import React, { Component } from "react";
import * as G2 from "@antv/g2";
import { DataSet } from "@antv/data-set";
import dataSource from "./violinData";
import {
  Input,
  Select,
  Checkbox,
  Menu,
  Dropdown,
  Icon,
  message,
  Slider
} from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import {
  colorRgb,
  debounce,
  removeColPickMethod
} from "../../utils/tableMethods";
import { coloArr, valueArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  ChartSet,
  XaxisSet,
  YaxisSet
} from "../common/plotCommon/SetComponent";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import $ from "jquery";
import api from "../../fetch/fetch";
import "../../style/barplot";
import "../../style/InteStripBarplot";
import { $CombinedState } from "redux";

const { Option } = Select;
const maintitleFont = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];
const maintitleFontsize = ["10", "12", "13", "14", "15", "16"];
let timer = null; //定时器

class ViolinPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      plotTitle: "小提琴图示例",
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
      graphState: false, //图表设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      chartParam: {
        add_gride: true,
        add_box: true,
        color_name: "first_color",
        opacity_scale: 0.3,
        banwidth_scale: 0.17
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "10",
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
      width: 0,
      height: 0,
      margin: {
        top: 50,
        right: 90,
        bottom: 50,
        left: 70
      }
    };
    this.chartOpen = true;
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });

    this.resizeChange();

    if (storageFn("ViolinPlot")) {
      var plot = JSON.parse(storageFn("ViolinPlot"));
      this.chartOpen = plot.noState.chartOpen;
      this.setState(
        {
          ...plot.submit,
          ...plot.other
        },
        () => {
          // this.drawChart();
        }
      );
    } else {
      if (this.props.location.state) {
      } else {
        // this.sampleFn();
      }
    }
  }

  resizeChange = () => {
    const resize_node = document.getElementById("plot-content-img-box");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth,
            height: clientHeight * 0.95
          },
          () => {
            this.createViolin();
          }
        );
      }
    }
  };

  componentDidUpdate() {}

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("ViolinPlot");
    clearTimeout(timer);
    clearTimeout(this.timeOut);
  }

  sampleFn = () => {};

  showUpload = () => {
    const select = this.state.select;
    this.setState({
      select: select ? false : true,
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
    const { graphState, xaxisState, yaxisState } = this.state;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: !graphState
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: !xaxisState
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: !yaxisState
        }));
        break;
    }
  };

  formValueChange = (value, name, param, types) => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    if (param === "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.createViolin();
      }
    } else if (param === "xaxisParam") {
      xaxisParam[name] = value;
    } else {
      yaxisParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam
    });
  };

  transparencyChange = (value, name) => {
    const { chartParam } = this.state;
    chartParam[name] = value;
    this.setState({
      chartParam: chartParam
    });
    this.createViolin();
  };

  // updateMethodTag = type => {
  //   const { xaxisParam, yaxisParam } = this.state;
  //   if (type === "xaxisParam") {
  //     d3.selectAll(".xaxis-container")
  //       .selectAll("text")
  //       .attr("fill", xaxisParam.x_text_color)
  //       .attr("font-size", xaxisParam.x_text_size)
  //       .attr("font-family", xaxisParam.x_text_font);
  //   } else {
  //     d3.selectAll(".yaxis-container")
  //       .selectAll("text")
  //       .attr("fill", yaxisParam.y_text_color)
  //       .attr("font-size", yaxisParam.y_text_size)
  //       .attr("font-family", yaxisParam.y_text_font);
  //   }
  // };

  // updateMethod = type => {
  //   const { xaxisParam, yaxisParam } = this.state;
  //   if (type === "xaxisParam") {
  //     d3.selectAll(".x-title-container")
  //       .selectAll("text")
  //       .text(xaxisParam.x_title)
  //       .attr("fill", xaxisParam.x_title_color)
  //       .attr("font-size", xaxisParam.x_title_size)
  //       .attr("font-family", xaxisParam.x_title_font);
  //   } else {
  //     d3.selectAll(".y-title-container")
  //       .selectAll("text")
  //       .text(yaxisParam.y_title)
  //       .attr("fill", yaxisParam.y_title_color)
  //       .attr("font-size", yaxisParam.y_title_size)
  //       .attr("font-family", yaxisParam.y_title_font);
  //   }
  // };

  plotStyleFn = (name, e) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.checked;
    this.setState({
      chartParam: chartParam
    });

    // this.updateFn(false);
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam } = this.state;
    if (val === ".xaxis-color") {
      return colorPrefix(xaxisParam.x_title_color);
    } else if (val === ".yaxis-color") {
      return colorPrefix(yaxisParam.y_title_color);
    } else if (val === ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else {
      return colorPrefix(yaxisParam.y_text_color);
    }
  };

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { xaxisParam, yaxisParam } = this.state;
        if (val === ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val === ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val === ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else {
          yaxisParam.y_text_color = "#" + hex;
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam
        });
        // this.updateFn(false);
        $(el).colpickHide();
      }
    });
  };

  submitImg = () => {};

  paramsFn = () => {
    const { chartParam, xaxisParam, yaxisParam, plot_file_path } = this.state;
    const params = Object.assign({}, chartParam, xaxisParam, yaxisParam);
    params["plot_filepath"] = plot_file_path;
    return params;
  };

  saveArg = () => {
    const { chartParam, xaxisParam, yaxisParam } = this.state;
    const stateValue = this.state;
    const plotparams = {
      submit: {
        chartParam: chartParam,
        xaxisParam: xaxisParam,
        yaxisParam: yaxisParam
      },
      other: {
        data: stateValue.data,
        columns: stateValue.columns,
        plotTitle: stateValue.plotTitle,
        fileState: stateValue.fileState,
        graphState: stateValue.graphState,
        xaxisState: stateValue.xaxisState,
        yaxisState: stateValue.yaxisState,
        submitState: stateValue.submitState,
        project_id: stateValue.project_id
      },
      noState: {
        chartOpen: this.chartOpen
      }
    };
    storageFn("ViolinPlot", JSON.stringify(plotparams));
  };

  downloadButton = () => {
    let canvas = document.querySelector("canvas");
    let a = document.createElement("a");
    a.href = canvas.toDataURL("image/png"); // 将画布内的信息导出为png图片数据
    a.download = "小提琴图"; // 设定下载名称
    a.click(); // 点击触发下载
  };

  createViolin = () => {
    document.getElementById("mountNode").innerHTML = "";

    const { height, chartParam } = this.state;
    const ds = new DataSet({
      state: {
        bandwidth: parseFloat(chartParam.banwidth_scale, 10),
        step: parseFloat(0.2, 10)
      }
    });

    const fields = ["PetalWidth", "PetalLength", "SepalWidth", "SepalLength"];
    // 小提琴图用 KDE transform 提供数据
    const dv1 = ds
      .createView()
      .source(dataSource)
      .transform({
        type: "kde",
        bandwidth: chartParam.banwidth_scale, //ds.state.bandwidth, // 计算概率函数的 bandwidth
        step: ds.state.step, // 计算采样点的数据间隔。注意不能比采样数据范围大
        extent: [-1, 10], // 采样范围
        fields: fields,
        as: ["key", "y", "size"], // 生成的统计字段：字段名、采样点、采样点对应的概率值
        groupBy: [""],
        minSize: 0.01 // 小于这个值的概率将被忽略
      });
    // 需要根据分组提供分位值等统计数据，所以提前拍平数据
    const dv2 = ds.createView().source(dataSource);
    dv2.transform({
      type: "fold",
      fields: fields
    });
    // 计算 95% 分位值，用于画 95% 分位线
    const dv3 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "bin.quantile",
        field: "value",
        as: "y",
        groupBy: ["key", ""],
        p: [0.025, 0.975]
      });
    // 计算 Q1 和 Q3 分位值，用于画分位线
    const dv4 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "bin.quantile",
        field: "value",
        as: "y",
        groupBy: ["key", ""],
        p: [1 / 4, 3 / 4]
      });
    // 计算中位值
    const dv5 = ds
      .createView()
      .source(dv2)
      .transform({
        type: "aggregate",
        fields: ["value"],
        operations: ["median"],
        as: ["y"],
        groupBy: ["key", ""]
      });
    const chart = new G2.Chart({
      container: "mountNode",
      forceFit: true,
      height: height,
      padding: 70,
      animate: false,
      theme: {
        widthRatio: {
          column: 0.7 // 小提琴图最宽处占总宽度的比例
        },
        colors: valueArr[chartParam.color_name]
      }
    });

    chart.legend(false);
    chart.scale({
      key: {
        sync: true,
        alias: "这是X轴标题"
      }, // key 字段在其中一个 view 映射到 color 了，在其他所以需要同步，否则
      y: {
        sync: true,
        alias: "这是Y轴标题"
      }
    });

    chart.axis("key", {
      title: {
        textStyle: {
          fontSize: 12, // 文本大小
          textAlign: "center", // 文本对齐方式
          fill: "red", // 文本颜色
          fontFamily: "SimSun"
        }
      },
      grid: {
        zIndex: -1,
        align: "center",
        alternateColor: "#f5f5f5",
        type: "polygon",
        lineStyle: {
          stroke: "white"
        }
      },
      tickLine: {
        alignWithLabel: false
      }
    });
    chart.axis("y", {
      title: {
        textStyle: {
          fontSize: 12, // 文本大小
          textAlign: "center", // 文本对齐方式
          fill: "red", // 文本颜色
          fontFamily: "SimSun"
        }
      },
      line: G2.Global.axis.top.line,
      tickLine: G2.Global.axis.top.tickLine,
      grid: null
    });

    // violin plot
    const view1 = chart.view();
    view1.source(dv1);
    view1
      .violin()
      .position("key*y")
      .color("key")
      .size("size")
      .style({
        lineWidth: 1,
        fillOpacity: chartParam.opacity_scale,
        strokeOpacity: 0.75
      })
      .tooltip(false);
    // 95% confidence interval
    const view3 = chart.view();
    view3.source(dv3);
    view3
      .interval()
      .position("key*y")
      .color("key")
      .size(1)
      .style({
        fill: "black",
        lineWidth: 0
      })
      .tooltip(false);
    // Q1 / Q3
    const view4 = chart.view();
    view4.source(dv4);
    view4
      .interval()
      .position("key*y")
      .color("key")
      .size(8)
      .style({
        fill: "black",
        fillOpacity: 1
      })
      .tooltip("y", function (value) {
        return {
          name: "Q1-Q3",
          value: value
        };
      });
    // median
    const view5 = chart.view();
    view5.source(dv5);
    view5
      .point()
      .position("key*y")
      .color("Species")
      .size(3)
      .style({
        fill: "white",
        lineWidth: 0
      })
      .tooltip("y", function (value) {
        return {
          name: "Median",
          value: value
        };
      });
    chart.render();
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
      graphState,
      plotTitle,
      chartParam,
      xaxisParam,
      yaxisParam
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
      </Menu>
    );
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson("plot/strip_local/", formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = columnsData(res.data);
                      this.setState(
                        {
                          submitState: 0,
                          data: data.data,
                          uploadState: true,
                          columns: data.columns,
                          plot_file_path: res.data.local_filepath,
                          isFontweight: true,
                          error: "文件上传成功"
                        },
                        () => {
                          timer = setTimeout(() => {
                            this.setState({
                              error: "",
                              uploadState: false
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(err => {
            message.error(err);
          });
      }
    };

    return (
      <div className="plot bar-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <div className="title">{plotTitle}</div>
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
              <div className="plot-content-img-download">
                <div
                  id="mountNode"
                  style={{ width: "100%", height: "100%" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponent
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isElse={true}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {coloArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      图表样式
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={chartParam.add_gride}
                        onChange={e => this.plotStyleFn("add_gride", e)}
                      >
                        <span className="check-val">添加网格线</span>
                      </Checkbox>

                      <Checkbox
                        checked={chartParam.add_box}
                        onChange={e => this.plotStyleFn("add_box", e)}
                      >
                        <span className="check-val">添加盒型图</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1">填充透明度</div>
                    <div
                      className="chart-style-item2"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <img
                        src={require("../../image/opacity.png")}
                        style={{
                          width: 16,
                          height: 16,
                          marginRight: 20
                        }}
                        alt="透明度"
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={chartParam.opacity_scale}
                        onChange={value =>
                          this.transparencyChange(value, "opacity_scale")
                        }
                        style={{ width: 182, margin: 0 }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1">核函数带宽</div>
                    <div
                      className="chart-style-item2"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <img
                        src={require("../../image/opacity.png")}
                        style={{
                          width: 16,
                          height: 16,
                          marginRight: 20
                        }}
                        alt="透明度"
                      />
                      <Slider
                        min={0.04}
                        max={0.3}
                        step={0.005}
                        value={chartParam.banwidth_scale}
                        onChange={value =>
                          this.transparencyChange(value, "banwidth_scale")
                        }
                        style={{ width: 182, margin: 0 }}
                      />
                    </div>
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
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                    <div className="family-item1">字体</div>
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
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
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
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
                    <div className="family-item1">字体</div>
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
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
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
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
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
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default ViolinPlot;
