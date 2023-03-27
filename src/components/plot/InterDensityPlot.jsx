import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { gradualColor, dispersedColor } from "../../utils/tableMethods";
import * as d3 from "d3";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import {
  storageFn,
  columnsData,
  familyStaticArr,
  fontSizeStaticArr
} from "../../utils/utils";
import {
  TableModal,
  NodeSizeInput,
  SingleCheckbox,
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  CustomColorComponent,
  MultiCheckedIconOtherComponent
} from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  RadioWordwrap,
  InputAddonComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import { history } from "../../App";
const { Panel } = Collapse;

const gridsizeRe = /^([1-9][0-9]*)?$/;
const alphaRe = /^((0(\.|(\.\d{0,1})?))|1)?$/;
const bwJustRe = /^(([0-4](\.|(\.\d{0,1})?))|5)?$/;
const linewidthRe = /^(([0-2](\.|(\.\d{0,1})?))|3)?$/;
const densityImg = require("./../../image/density_data.svg");

const ColorMap = {
  first_color: ["#FF0000", "#0000FF","#2E8B57"],
  second_color: ["#2E8B57","#A0522D","#FFB6C1"],
  third_color: ["#B2182B", "#2166AC","#F8EFE9"],
  fourth_color: ["#0000FF", "#0CE2F2", "#FF0000"],
  fifth_color: ["#084081", "#6AC1C8", "#F7FCF0"],
  sixth_color: ["#0000FF", "#ffffff", "#FF0000"],
  seventh_color: ["#0000AA", "#A1FFDB", "#AA0000"],
  eighth_color: ["#3399CC", "#ffffff", "#FF6666"]
};

const ColorMapArr = [
  {
    name: "Set1",
    value: "first_color",
    icon: "icon-Set1"
  },
  {
    name: "Set2",
    value: "second_color",
    icon: "icon-set2"
  },
  {
    name: "tab10",
    value: "third_color",
    icon: "icon-tab10"
  },
  {
    name: "tab20",
    value: "fourth_color",
    icon: "icon-tab20"
  },
  {
    name: "gnbu",
    value: "fifth_color",
    icon: "icon-gnbu"
  },
  {
    name: "Gwr",
    value: "sixth_color",
    icon: "icon-gwr"
  },
  {
    name: "matlablike",
    value: "seventh_color",
    icon: "icon-matlablike"
  },
  {
    name: "Bwr",
    value: "eighth_color",
    icon: "icon-bwr"
  }
];

const multipleArr = [
  {
    icon: "icon-g_density_stratification",
    iconActive: "icon-density_stratification",
    value: "layer",
    title: "分层"
  },
  {
    icon: "icon-g_density_packing",
    iconActive: "icon-density_packing",
    value: "stack",
    title: "堆叠"
  },
  {
    icon: "icon-g_density_percentage",
    iconActive: "icon-density_percentage",
    value: "fill",
    title: "百分比"
  }
];

const logScale = [
  {
    name: "无",
    value: false
  },
  {
    name: "log10",
    value: true
  }
];

const linestyleArr = [
  {
    name: (
      <img
        src={require("./../../image/plot_line.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "solid"
  },
  {
    name: (
      <img src={require("./../../image/plot_dot.svg")} style={{ width: 180 }} />
    ),
    value: "dotted"
  },
  {
    name: (
      <img
        src={require("./../../image/plot_spacing.svg")}
        style={{ width: 180 }}
      />
    ),
    value: "dashed"
  },
];

export default class InterDensityPlot extends Component {
  state = {
    tab: 0,
    updateState: 0,
    loading: false,
    project_id: "",
    submitState: 0,
    // 事例文件路径
    plot_file_path: "",
    tableVisible: false,

    columns: [],
    dataSource: [],
    plot_data: [],
    plotImg: "",
    // 下载地址
    downloadUrl: {},
    submitStatus: false,
    // 画布宽度
    width: 0,
    // 画布高度
    height: 0,
    // 图表数据
    chartData: [],
    // 图表颜色
    chartBg: "first_color",
    // 线条宽度
    linewidth: 1,
    // 线条设置
    linestyle: "solid",
    // 数据处理
    log_scale: false,
    // 线条平滑度
    bw_adjust: 0.5,
    // 是否填充
    shade: true,
    // 累计分布
    cumulative: false,
    // 统计点数
    gridsize: 200,
    // 不透明度
    alpha: 0.5,
    // 图形样式
    multiple: "layer",
    // 文本标题
    title: "",
    // 文本字体
    title_font: "Arial",
    // 文本字号
    title_fontsize: 14,
    // 文本颜色
    title_color: "#000000",
    // x轴文本
    x_title: "",
    // x轴字体
    x_title_font: "Arial",
    // x轴字号
    x_title_size: 12,
    // x轴文本颜色
    x_title_color: "#000000",
    // y轴文本
    y_title: "",
    // y轴字体
    y_title_font: "Arial",
    // y轴字号
    y_title_size: 12,
    // y轴文本颜色
    y_title_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    this.resizeChange();
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("InterDensityPlot")) {
      this.setState({
        loading: false,
        ...JSON.parse(sessionStorage.getItem("InterDensityPlot"))
      });
    } else {
      // 预览示例文本
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    sessionStorage.removeItem("InterDensityPlot");
  }

  // 获取chartData和数据文件
  sampleFn = type => {
    handleFetchGet(cloudApi.InterDensityPlot)
      .then(({ data }) => {
        console.log("get",data);
        if (data.code === 2000) {
          let obj = {};
          if (type === "default" || type === "reset") {
            const tableObj = columnsData(data.input);
            obj = {
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              chartData: data.plot_data,
              plot_data: data.input.show_data,
              plot_file_path: data.input.data_path
            };
          }
          this.setState(obj,() => {
            if(this.state.chartData.length > 0) {
              this.drawChart()
            }
            sessionStorage.setItem("InterDensityPlot", JSON.stringify(this.state))
          });
        } else {
          message.error(data.message);
        }
      })
      .catch((err) => {
        console.log(err);
        message.error("获取数据失败！");
      });
  };

  // 获取参数预览图片
  resultPreview = id => {
    handleFetchGet(`${cloudApi.InterDensityPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          this.setState(
            {
              tab: 1,
              project_id: id,
              updateState: 2,
              submitState: 1,
              downloadUrl: {
                ...data.plot_data
              },
              ...data.param_data,
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_data: data.data_file.show_data,
              plot_file_path: data.data_file.path,
              plotImg:
                data.plot_data.png.preview + "?random=" + new Date().getTime(),
              submitStatus:
                data.data_file.show_data.length &&
                data.data_file.show_data[0].length !== 1
                  ? true
                  : false
            },
            () => {
              if(this.state.chartData.length > 0){
                this.drawChart();
              }
              sessionStorage.setItem("InterDensityPlot", JSON.stringify(this.state));
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 提交绘图
  submitImg = () => {
    const { loading, plot_data, plot_file_path } = this.state;
    if (loading) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (this.condition()) return;
    this.setState({
      loading: true,
      submitState: 2
    });
    handleFetchPostJson(cloudApi.InterDensityPlot, {
      input: plot_file_path,
      plot_param: {
        ...this.saveArg()
      }
    })
      .then(({ data }) => {
        let obj = {};
        console.log("post更新",data);
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            project_id: data.project_id,
            chartData: data.plot_data,
            submitStatus:
              plot_data.length && plot_data[0].length !== 1 ? true : false
          };
          message.success("绘图成功！");
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            loading: false,
            submitState: data.code === 2000 ? 1 : 0
          },
          () => {
            if(this.state.chartData.length > 0) {
              this.drawChart();
            }
            if (data.code === 2000) {
              sessionStorage.setItem("InterDensityPlot", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(() => {
        message.error("提交失败！");
        this.setState({
          submitState: 0,
          loading: false
        });
      });
  };

  condition = () => {
    let { bw_adjust, linewidth, gridsize, alpha } = this.state;
    if (bw_adjust < 0 || bw_adjust > 1.5) {
      message.warning("请输入正确的平滑度！");
      return true;
    } else if (linewidth < 1) {
      message.warning("请输入正确的线条粗细！");
      return true;
    } else if (gridsize < 3) {
      message.warning("请输入正确的统计点数！");
      return true;
    } else if (!alpha) {
      message.warning("请输入透明度！");
      return true;
    }
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  // 图表调整
  selectChange = (value, name) => {
    console.log(name,value);
    this.setState({
      [name]:value
    },() => {
      const types = ["multiple","cumulative","log_scale"]
      types.includes(name) ? this.submitImg() : this.updateFn();
    });
  };

  // input切换
  inputBlur = (value, type) => {
    console.log(value,type);
    if (this.state[type]) {
      this.setState({
        [type]: value
      },() => {
        type === "gridsize" ? this.submitImg() : this.updateFn();
        this.drawChart();
      });
    }
  };

   // 更新图片
   updateFn = () => {
    const { 
      project_id,
      chartBg,
      linewidth,
      linestyle,
      bw_adjust,
      shade,
      alpha,
      title,
      title_font,
      title_fontsize,
      title_color,
      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      y_title,
      y_title_font,
      y_title_size,
      y_title_color
     } = this.state;
    if (!project_id ) return;
    if (this.condition()) return;
    handleFetchPut(cloudApi.InterDensityPlot, {
      project_id: project_id,
      plot_param: {
        chartBg,
        linewidth,
        linestyle,
        bw_adjust,
        shade,
        alpha,
        title,
        title_font,
        title_fontsize,
        title_color,
        x_title,
        x_title_font,
        x_title_size,
        x_title_color,
        y_title,
        y_title_font,
        y_title_size,
        y_title_color
      }
    })
      .then(({ data }) => {
        console.log("put更新",data);
        if (data.code === 2000) {
          history.replace(location.pathname);
        } else {
          message.error(data.message);
        }
        if (data.code === 2000) {
          sessionStorage.setItem("InterDensityPlot", JSON.stringify(this.state));
        }
        if(this.state.chartData.length > 0) {
          this.drawChart();
        }
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  inputChange = (value, name) => {
    if (name === "alpha") {
      if (!alphaRe.test(value)) return;
    } else if (name === "linewidth") {
      if (!linewidthRe.test(value)) return;
    } else if (name == "gridsize") {
      if (!gridsizeRe.test(value)) return;
    } else if (name === "bw_adjust") {
      if (!bwJustRe.test(value)) return;
    }
    this.setState({
      [name]: value
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods("#chartSet-palette-color", "chartSet", "color");
      });
    }
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#themeSet-title-color",
          "themeSet",
          "title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxisSet-title-color",
          "xAxisSet",
          "x_title_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxisSet-title-color",
          "yAxisSet",
          "y_title_color"
        );
      });
    }
  };

  // 颜色切换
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
        this.setState({
          [name]: "#" + hex
        },() => {
          if(this.state.chartData.length > 0) {
            this.drawChart();
          }
        });
        $(el).colpickHide();
      }
    });
  };

  // 下载
  downloadButton = type => {
    const { width, height } = this.state;
    const svg = document.querySelector("#densityChart");
    const xml = new XMLSerializer().serializeToString(svg);
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "密度图",
      type: type,
      size: [width, height]
    })
      .then(res => {
        console.log(res);
        if (res.data.errMsg === "ok") {
          console.log(res.data.file_url);
          // window.open(res.data.file_url);
        } else {
          message.error("下载失败！");
        }
      })
      .catch(() => {
        message.error("下载失败！");
      });
  };

  // 尺寸变化
  resizeChange = () => {
    const getCurrentSize = () => {
      const chartWidth = d3.select("#chartBox").style("width");
      const chartHeight = d3.select("#chartBox").style("height");

      const currentWidth = parseInt(chartWidth);
      const currentHeight = parseInt(chartHeight);

      this.setState({
        width: +currentWidth*5/6,
        height: +currentHeight*5/6,
      }, () => {
        if(this.state.chartData.length > 0) {
          this.drawChart();
        }
      })
    }
    getCurrentSize();
    window.addEventListener("resize",getCurrentSize)
  }
  // 画图
  drawChart = () => {
    const { 
      width,
      height,
      chartData,
      linewidth,
      linestyle,
      multiple,
      chartBg,
      shade,
      alpha,
      bw_adjust,
      title, 
      title_font,
      title_fontsize,
      title_color,
      x_title,
      x_title_font,
      x_title_size,
      x_title_color,
      y_title,
      y_title_font,
      y_title_size,
      y_title_color } = this.state;

    const margin = {
      top: 60,
      bottom: 60,
      left: 60,
      right: 90,
    }

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // 边框样式
    const strokeType = {
      dotted: linewidth,
      solid:"none",
      dashed: 10
    }

    // 对数据进行分组
    const groupData = d3.nest()
      .key(d => d.type)
      .entries(chartData);
    // 对x轴进行升序排序
    groupData.forEach((item)=>{
      item.values.sort((a,b) => a.xAxis - b.xAxis)
    })

    // 按y轴最大值大小升序排序
    groupData.sort(
      (a, b) => {   
        return d3.max(b.values, (item) => item.yAxis) - d3.max(a.values, (item) => item.yAxis)
      }
    );
    // 填充颜色比例尺
    const fillColor = d3.scaleOrdinal()
      .domain(groupData.map(item => item.key))
      .range(ColorMap[chartBg]);
    // x轴最小值
    const xDataMin = d3.min(chartData,item => item.xAxis);
    // x轴最大值
    const xDataMax = d3.max(chartData, item => item.xAxis);
    // y轴最大值
    const yDataMax = d3.max(chartData, item => item.yAxis);
    // y轴最小值
    const yDataMin = d3.min(chartData, item => item.yAxis);
    // 普通x轴比例尺
    const xScale = d3
      .scaleLinear()
      .domain([xDataMin,xDataMax])
      .range([0, innerWidth]);
    // 普通y轴比例尺
    const yScale = d3
      .scaleLinear()
      .domain([yDataMin, yDataMax])
      .range([innerHeight, 0])
    // 堆叠y轴比例尺
    // const dScale = d3
    //   .scaleLinear()
    //   .range([innerHeight, 0])
    // // 堆叠百分比比例尺
    // const percentScale = d3.scaleLinear()
    //   .domain([0, 1])
    //   .range([innerHeight,0])
    // 根据宽度获取x轴对应值
    const getXScale = d3.scaleLinear()
      .domain([0, innerWidth])
      .range([0, xDataMax])
 
    d3.select("#container").select("svg") && d3.select("#container").select("svg").remove("g")

    const svg = d3
      .select("#container")
      .append("svg")
      .attr("id","densityChart")
      .attr("width", width)
      .attr("height", height);

    const group = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);
      
    let mygroup = group.append("g").attr("id","myArea");
    // 不同图表数据处理
    // const handleData = (groupData, multiple) => {
    //   if(multiple === "layer") return groupData;
    //   if(multiple === "stack") {
    //     const series = groupData.map(item => item.values);
    //     for (let i = 0; i < series.length; i++) {
    //       series[i] = series[i].map((item) => {
    //         let idx, lastYAxis;
    //         if (!i) {
    //           lastYAxis = 0;
    //         } else {
    //           idx = series[i - 1].findIndex((d) => d.data.xAxis === item.xAxis);
    //           idx === -1 ? (lastYAxis = 0) : (lastYAxis = series[i - 1][idx][1]);
    //         }
    //         let val = [lastYAxis, lastYAxis + item.yAxis];
    //         val.data = item;
    //         return val;
    //       });
    //       series[i].key = series[i][0].data.type;
    //     }
    //     const dScaleMax = d3.max(series, item => {
    //       return d3.max(item, d => {
    //         return d[1]
    //       })
    //     })
    //     dScale.domain([0, dScaleMax]);
    //     console.log(series);
    //     return series;
    //   }
    //   if(multiple === "fill") {
    //     const series = groupData.map(item => item.values);
    //     const sumArr = [];
    //     for (let j = 0; j < series[0].length; j++) {
    //       let sum = 0;
    //       for (let i = 0; i < series.length; i++) {
    //         sum += series[i][j].yAxis;
    //       }
    //       sumArr.push(sum);
    //     }
    //     for (let i = 0; i < series.length; i++) {
    //       series[i] = series[i].map((item,index) => {
    //         let idx, lastYAxis;
    //         if (!i) {
    //           lastYAxis = 0;
    //         } else {
    //           idx = series[i - 1].findIndex((d) => d.data.xAxis === item.xAxis);
    //           idx === -1 ? (lastYAxis = 0) : (lastYAxis = series[i - 1][idx][1]);
    //         }
    //         let val = [lastYAxis, lastYAxis + item.yAxis/sumArr[index]];
    //         val.data = item;
    //         return val;
    //       });
    //       series[i].key = series[i][0].data.type;
    //     }
    //     console.log(series);
    //     return series;
    //   }
    // }
    // 画图
    const draw = (groupData, multiple) => {
      if(groupData.length === 0) return;
      // const chartData = handleData(groupData,multiple);
      const chartData = groupData;
      const area = d3
        .area()
        .curve(d3.curveCatmullRom.alpha(bw_adjust))
        .x((d) => {
          // if(multiple === "layer") {
          //   return xScale(d.xAxis)
          // }
          // if(multipleArr.includes(multiple)) {
          //   return xScale(d.data.xAxis)
          // }
          return xScale(d.xAxis)
        })
        .y0((d) => {
          return innerHeight;
          // if(multiple === "layer") {
          //   return innerHeight;
          // }
          // if(multipleArr.includes(multiple)) {
          //   return dScale(d[0])
          // }
        })
        .y1((d) => {
          // if(multiple === "layer") {
          //   return yScale(d.yAxis)
          // }
          // if(multipleArr.includes(multiple)) {
          //   return dScale(d[1])
          // }
          return yScale(d.yAxis)
        })
        
      // 面积
      mygroup
        .selectAll("path")
        .data(chartData)
        .join("path")
        .attr("d", item => {
           return area(item.values)
          // if(multiple === "layer") {
          //   return area(item.values)
          // }
          // if(multipleArr.includes(multiple)) {
          //   return area(item)
          // }
        })
        .attr("stroke", item => {
            return fillColor(item.key)
        })
        .attr("stroke-width", linewidth)
        .attr("stroke-dasharray", strokeType[linestyle])
        .attr("fill", item => {
          return shade ? fillColor(item.key) : "none"
        })
        .style("fill-opacity", alpha); 
    };
    
    draw(groupData, multiple);

    // const yScaleType = {
    //   layer: yScale,
    //   stack: dScale,
    //   fill: percentScale
    // }
    // 获取tags
    const tags = groupData.map(item => item.key);
    // x坐标轴
    const xAxisData = d3.axisBottom(xScale).tickSize(5);
    // y坐标轴
    const yAxisData = d3.axisLeft(yScale).tickSizeOuter(0);
    let keyNum = 0;
    // tags图例
    group
      .append("g")
      .selectAll("rect")
      .data(tags)
      .join("rect")
      .attr("width", 25)
      .attr("height", 10)
      .attr("fill", (item) => fillColor(item))
      .attr("opacity", alpha)
      .on("click", data => {
        d3.select("#container")
          .selectAll("rect")
          .attr("fill",item => {
            if(item !== data){
              return fillColor(item)
            }
            return "#ddd"
          });
        // 重绘
        d3.select("#myArea").remove();
        mygroup = group.append("g").attr("id","myArea");
        const result = groupData.filter((item) => item.key !== data);
        draw(result,multiple)
      })
      .attr("x", (d)=>{
        // console.log(d3.max(chartData, (d) => d.xAxis)+1);
        return xScale(d3.max(chartData, (d) => d.xAxis)+1)
      })
      .attr("y",() => {
        keyNum += 1;
        return keyNum*20;
      })
    
    const container = document.querySelector("#container");
    container.addEventListener("click",(event) => {
      const tagName =  event.target.tagName;
      if(tagName !== "rect") {
        d3.select("#myArea").remove();
        mygroup = group.append("g").attr("id","myArea");
    
        draw(groupData,multiple);
        d3.select("#container")
          .selectAll("rect")
          .attr("fill",item => fillColor(item));
      }
    })

    keyNum = 0
    // tags 文本
    group.append("g")
      .selectAll("text")
      .data(tags)
      .join("text")
      .text((d) => d)
      .attr("x",xScale(d3.max(chartData, (d) => d.xAxis))+50)
      .attr("y",() => {
        keyNum += 1;
        return keyNum*20 + 8;
      })
  
    // 上横线
    group
      .append("g")
      .append("path")
      .attr("d",`M 0 0.5 L ${xScale(xDataMax)} 0.5`)
      .attr("stroke","#555")

    // 下横线
    group
      .append("g")
      .attr("transform",`translate(${xScale(xDataMax)},0)`)
      .append("path")
      .attr("d",`M 0 0 L 0 ${yScale(0)}`)
      .attr("stroke","#555")

    // 标题文本
    svg.append("g")
      .append("text")
      .text(title)
      .attr("fill",title_color)
      .attr("font-size",title_fontsize)
      .attr("font-family",title_font)
      .attr("transform",`translate(${xScale(xDataMax)/2},${margin.top-20})`)
    
    // x轴文本
    svg.append("g")
      .append("text")
      .text(x_title)
      .attr("fill",x_title_color)
      .attr("font-size",x_title_size)
      .attr("font-family",x_title_font)
      .attr("transform",`translate(${xScale(xDataMax)/2},${height-15})`)
    
    // y轴文本
    svg.append("g")
    .attr("transform",`rotate(90,10,${innerHeight/2})`)
    .append("text")
    .text(y_title)
    .attr("fill",y_title_color)
    .attr("font-size",y_title_size)
    .attr("font-family",y_title_font)
    .attr("transform",`translate(0,${yScale(d3.min(chartData,d=>d.yAxis))/2})`)

    const xAxisGroup = group.append("g").call(xAxisData);
    group.append("g").call(yAxisData);
    xAxisGroup.attr("transform", `translate(${0},${innerHeight})`);
    
    // x轴指示线
    const x_tipGroup = group
      .append("g")
      .attr("transform",`translate(-70,0)`)

    x_tipGroup 
      .append("path")
      .attr("d",`M 0 0 L ${0} ${yScale(0)}`)
      .attr("stroke","#666")
      .attr("stroke-dasharray",5)
    
    // y轴指示线
    const y_tipGroup = group
      .append("g")
      .attr("transform","translate(0,-110)")
      
    y_tipGroup
      .append("path")
      .attr("d",`M 0 0 L ${xScale(xDataMax)} 0`)
      .attr("stroke","#666")
      .attr("stroke-dasharray",5)

   const densityChart = document.querySelector("#densityChart");
   const mytips = d3.select("#mytips");

   const showTipLine = chartData.every((item) => item.xAxis%1 === 0);
   if(showTipLine) {
    densityChart.addEventListener("mousemove",(event) => {
        const xlen = event.offsetX - margin.left;
        const ylen = event.offsetY - margin.top;

        if(xlen > 0 && xlen < xScale(xDataMax) && ylen > 0 && ylen < yScale(0)) {
          x_tipGroup
            .transition()
            .duration(50)
            .attr("transform",`translate(${xlen},0)`)

          y_tipGroup
            .transition()
            .duration(50)
            .attr("transform",`translate(0,${ylen})`)
    
          let tipText = "";

          const xData = parseInt(getXScale(xlen));
          
          groupData.forEach(item => {
            item.values.forEach(data => {
              if(data.xAxis === xData) {
                tipText += `<span>${data.type}:&nbsp;&nbsp;&nbsp;${data.yAxis}</span><br/>`
              }
            })
          })


          mytips
            .style("left",()=>{
              if(tipText) {
                return  xlen+80 + "px"
              }
              return "-200px"
            })
            .style("top",()=>{
              if(tipText) {
                return ylen-20 + "px"
              }
              return "-200px"
            })
            .style("padding","10px 20px")

          mytips.html(tipText)
        } else {
          x_tipGroup.attr("transform",`translate(-100,0)`)
          y_tipGroup.attr("transform",`translate(0,-${margin.top+10})`)
          mytips.style("left","-200px").style("top","-200px")
        }
    })
   }
  }

  // 提交绘图参数处理
  saveArg = () => {
    const {
      multiple,
      gridsize,
      log_scale,
      cumulative
    } = this.state;

    return {
      multiple:multiple,
      gridsize: Number(gridsize),
      log_scale: log_scale,
      cumulative:cumulative
    };
  };

  callBackFile = (obj, type) => {
    console.log(obj,type);
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  render() {
    const {
      tab,
      loading,
      updateState,
      submitState,
      tableVisible,
      plot_file_path,

      columns,
      dataSource,

      multiple,
      log_scale,
      cumulative,
      linewidth,
      bw_adjust,
      gridsize,
      chartBg,
      alpha,
      shade,
      linestyle,

      title,
      title_font,
      title_fontsize,
      title_color,

      x_title,
      x_title_font,
      x_title_size,
      x_title_color,

      y_title,
      y_title_font,
      y_title_size,
      y_title_color,

      submitStatus
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1" id="chartBox">
            {/* 绘图标题  */}
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            {/* 绘图 */}
            <div id="container" style={{position:"relative"}}>
              <div id="mytips" 
              style={{width:"120px",background:"#fff",borderRadius:"2px",
              boxShadow:"0px 2px 4px 0px rgba(0, 0, 0, 0.3)",position:"absolute",
              opacity:"0.8",left:"-200px",top:"-200px"}}></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* tab切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 图表数据 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
              isModalTable={true}
              onCancel={() => this.selectChange(true, "tableVisible")}
            />
            {/* 查看示例数据Modal */}
            <TableModal
              title="示例数据"
              modalStyle={{
                marginBottom: 15
              }}
              img={densityImg}
              visible={tableVisible}
              imgStyle={{ width: "inherit" }}
              modalClass="table-modal-style--width"
              onCancel={() => this.selectChange(false, "tableVisible")}
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={key => this.collapseChange(key)}
              >
                <Panel
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectIconColumnStyle
                    colorsArr={ColorMapArr}
                    value={chartBg}
                    labelName="图表颜色"
                    selectChartChange={value =>
                      this.selectChange(value, "chartBg")
                    }
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectBoxStyle={{
                      display: submitStatus ? "flex" : "none",
                      marginTop: 0,
                      paddingLeft: 25
                    }}
                    selectStyle={{
                      width: 210
                    }}
                  />

                  <NodeSizeInput
                    endMax={1}
                    step={0.1}
                    sliderMax={1}
                    labelName="透明度"
                    sliderValue={Number(alpha)}
                    sliderChange={value =>
                      this.selectChange(value, "alpha", "slider")
                    }
                    inputValue={alpha.toString()}
                    inputBlur={e => {
                      this.inputBlur(e.target.value, "alpha");
                    }}
                    inputChange={e =>
                      this.inputChange(e.target.value, "alpha", "input")
                    }
                    radioStyle={{
                      display: "none"
                    }}
                    iconStyle={{
                      display: "none"
                    }}
                    nodeSizeStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    nodeSizeWrap={{
                      marginTop: -7,
                      marginLeft: -10
                    }}
                    labelNameStyle={{
                      marginRight: 7,
                      marginTop: -6
                    }}
                    inputStyle={{ width: 62 }}
                    sliderStyle={{
                      width: 230
                    }}
                    inputWrapStyle={{
                      width: 230
                    }}
                  />
                  <MultiCheckedIconOtherComponent
                    labelName="图形样式"
                    iconArr={multipleArr}
                    checkedValue={multiple}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      minWidth: 86,
                      marginRight: 10
                    }}
                    iconStyle={{
                      fontSize: 40
                    }}
                    iconContainerStyle={{
                      // marginBottom: 15,
                      marginRight: 24
                    }}
                    multiCheckedIconStyle={{
                      display: submitStatus ? "flex" : "none",
                      paddingLeft: 25,
                      marginTop: 25,
                      marginBottom: 0,
                      alignItems: "center"
                    }}
                    multiChange={(value, index) =>
                      this.selectChange(value, "multiple")
                    }
                  />
                  <SingleCheckbox
                    labelName="填充"
                    checkedName="显示"
                    checked={shade}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "shade")
                    }
                  />
                </Panel>
                <Panel
                  key="dataSet"
                  header={
                    <TooltipComponent content="数据设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <RadioWordwrap
                    value={log_scale}
                    labelName="数据处理"
                    radioArr={logScale}
                    radioStyle={{
                      paddingLeft: 25,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10
                    }}
                    radioChange={value => this.selectChange(value, "log_scale")}
                  />
                  <InputAddonComponent
                    inputValue={gridsize}
                    labelName="统计点数"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "gridsize")}
                    onChange={e => this.inputChange(e.target.value, "gridsize")}
                    placeholder="默认值为200，最小值为3"
                  />
                  <SingleCheckbox
                    labelName="累计分布"
                    checkedName="显示"
                    checked={cumulative}
                    labelNameStyle={{
                      marginRight: 10
                    }}
                    singleBoxStyle={{
                      marginTop: 25,
                      paddingLeft: 25
                    }}
                    checkedChange={e =>
                      this.selectChange(e.target.checked, "cumulative")
                    }
                  />
                </Panel>
                <Panel
                  key="lineSet"
                  header={
                    <TooltipComponent content="线条设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <SelectComponent
                    labelName="线条样式"
                    value={linestyle}
                    selectArr={linestyleArr}
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      marginRight: 10
                    }}
                    selectStyle={{
                      width: 210
                    }}
                    selectBox={{
                      paddingLeft: 25
                    }}
                    selectChange={value =>
                      this.selectChange(value, "linestyle")
                    }
                  />
                  <InputAddonComponent
                    inputValue={linewidth}
                    labelName="线条粗细"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "linewidth")}
                    onChange={e =>
                      this.inputChange(e.target.value, "linewidth")
                    }
                    placeholder="默认值为1，区间为[1-3]"
                  />
                  <InputAddonComponent
                    inputValue={bw_adjust}
                    labelName="平滑度"
                    labelNameStyle={{
                      display: "inline-block",
                      width: 86,
                      paddingLeft: 25,
                      marginRight: 25
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    inputAddonStyle={{
                      marginTop: 25
                    }}
                    onBlur={e => this.inputBlur(e.target.value, "bw_adjust")}
                    onChange={e =>
                      this.inputChange(e.target.value, "bw_adjust")
                    }
                    placeholder="默认值为0.5，区间为[0-1.5]"
                  />
                </Panel>

                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    inputValue={title}
                    colorBg={title_color}
                    sizeValue={title_fontsize}
                    familyValue={title_font}
                    colorClass="themeSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "title_fontsize" : "title_font";
                      this.selectChange(value, font, "themeSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyArr={familyStaticArr}
                    familyValue={x_title_font}
                    sizeArr={fontSizeStaticArr}
                    colorClass="xAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "x_title_size" : "x_title_font";
                      this.selectChange(value, font, "xAxisSet");
                    }}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={updateState} />
                  }
                  disabled={storageFn("token") && updateState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxisSet-title-color"
                    inputChange={e =>
                      this.selectChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "y_title_size" : "y_title_font";
                      this.selectChange(value, font, "yAxisSet");
                    }}
                    familyArr={familyStaticArr}
                    sizeArr={fontSizeStaticArr}
                    titleStyle={{
                      paddingLeft: 10
                    }}
                    labelNameStyle={{
                      marginLeft: -5,
                      marginRight: 10
                    }}
                    fontStyle={{
                      paddingLeft: 10
                    }}
                    labelNameOtherStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      width: 135
                    }}
                    inputStyle={{
                      width: 210
                    }}
                    colorWrapStyle={{
                      paddingLeft: 10
                    }}
                    colorTemplateStyle={{
                      width: 210,
                      background: "#fff"
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
