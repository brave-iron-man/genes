import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectAnalysisComponent,
  MultiSelectComponent,
  ColpickComponent,
  IconFoldComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { dominantSpecies_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  stripscript
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import $ from "jquery";
import { history } from "../../../App";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const colorArr = ["#3B4992", "#EE0000"];
const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "circle"
  },
  {
    name: (
      <IconFont
        icon="icon-square"
        style={{ color: "#ccc", fontSize: 12, marginLeft: 2 }}
      />
    ),
    value: "square"
  },
  {
    name: (
      <IconFont icon="icon-triangle" style={{ color: "#ccc", fontSize: 13 }} />
    ),
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-symbolcross" style={{ color: "#ccc" }} />,
    value: "cross"
  },
  {
    name: (
      <IconFont
        icon="icon-symbolstar"
        style={{ color: "#ccc", fontSize: 18 }}
      />
    ),
    value: "star"
  },
  {
    name: (
      <IconFont
        icon="icon-symboldiamond"
        style={{ color: "#ccc", fontSize: 20, marginLeft: -2 }}
      />
    ),
    value: "diamond"
  },
  {
    name: <IconFont icon="icon-symbolwye" style={{ color: "#ccc" }} />,
    value: "wye"
  }
];
const symbolIcon = {
  circle: d3.symbolCircle,
  cross: d3.symbolCross,
  diamond: d3.symbolDiamond,
  square: d3.symbolSquare,
  star: d3.symbolStar,
  triangle: d3.symbolTriangle,
  wye: d3.symbolWye
};
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  },
  {
    value: "下载 svg",
    type: "svg"
  }
];
const long_chapter = "6_network/6.4_degree";
const chapter = "degree";

class DegreeDistr extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      legendColor: [],
      shapeArr: [],
      selectLeftArr: [],
      shapeColor: colorArr[0],
      chartSet: {
        color_name: "first_color",
        selectLeftValue: "",
        selectRightValue: "circle",
        legend_pos: "outside"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "Degrees",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "Node Counts",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 40,
        right: 160,
        bottom: 50,
        left: 100
      },
      yScale_max: 0,
      xScale_max: 0,
      xScale_min: 0,
      yScale_min: 0,
      chartData: [],
      base_record: "origin",
      recordArr: [],
      activeKey: "1",
      newPlan: true,
      recordValue: "origin",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      loading: false,
      reSet: false,
      updateing: false,
      treat_detail: [],
      submitDisable: false
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    let requestParams = {};
    let { state } = this.props.location;
    if (state && state.state === "successful") {
      this.setState({
        activeKey: "2",
        recordValue: state.name
      });
      requestParams = {
        record: state.name
      };
    }
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });
    handleFetchPostJson("imdiv/con_rlist/", {
      project_id: this.state.project_id
    }).then(res => {
      if (res && res.data.code === 2000) {
        const recordArr = this.state.recordArr;
        const record = [...res.data.record];
        record.forEach(item => {
          recordArr.push(item.record);
        });
        this.setState({
          recordArr: recordArr,
          originRecord: record
        });
      } else {
        this.setState({
          submitDisable: true
        });
        // message.error(res.data.message);
      }
    });
    this.degreePubSub = PubSub.subscribe("delRecordTask", (type, data) => {
      requestParams = {};
      let recordParams = "origin";
      let { state } = this.props.location;
      if (data.route !== location.pathname) return;
      // if (data.analysisType === "diversity") {
      if (
        data.operateType === "recordDelete" ||
        data.operateType === "setDelete"
      ) {
        if (state) {
          history.push(location.pathname);
        }
        return;
      } else if (data.operateType === "taskDelete") {
        if (state && state.state === "successful") {
          history.push(state.route);
        }
      } else if (data.operateType === "taskRoute") {
        requestParams =
          data.state === "successful"
            ? {
                record: data.name
              }
            : {};
        recordParams = data.state === "successful" ? data.name : "origin";
      }
      this.setState(preState => ({
        recordValue: recordParams,
        activeKey: data.state === "successful" ? "2" : preState.activeKey
      }));
      this.sequence({
        ...requestParams,
        project_id: this.state.project_id
      });
      // }
    });
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.78
          },
          () => {
            if (!this.state.message_tip) {
              this.dominantSpecies();
            }
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        if (!this.state.message_tip) {
          this.resizeChange();
        }
      }
    );
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value,
      treat_detail: this.state.originRecord[this.state.recordArr.indexOf(value)]
        .treat_detail
    });
  };

  selectLeftChange = value => {
    const { chartSet, legendColor } = this.state;
    let shapeColor = "";
    chartSet["selectLeftValue"] = value;
    legendColor.forEach(item => {
      if (item.name === value) {
        shapeColor = item.color;
      }
    });
    this.setState({
      chartSet: chartSet,
      shapeColor: shapeColor
    });
  };

  radioChartChange = value => {
    const { chartSet, margin } = this.state;
    chartSet["legend_pos"] = value;
    margin["right"] = value == "outside" ? 160 : 10;
    this.setState(
      {
        chartSet: chartSet
      },
      () => {
        this.dominantSpecies();
      }
    );
  };

  selectRightChange = value => {
    const { chartSet, shapeArr } = this.state;
    chartSet["selectRightValue"] = value;
    shapeArr.forEach(item => {
      if (chartSet.selectLeftValue === item.name) {
        item.shape = value;
      }
    });
    this.setState(
      {
        chartSet: chartSet,
        shapeArr: shapeArr
      },
      () => {
        this.dominantSpecies();
      }
    );
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xAxis-title-text").text(value);
    } else {
      yAxisSet[name] = value;
      d3.select(".yAxis-title-text").text(value);
    }
    this.setState({
      themeSet: themeSet,
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet } = this.state;
    if (obj_name === "themeSet") {
      let main_title_text = d3.select(".main-title-text");
      if (type === "font") {
        themeSet["main_title_font"] = value;
        main_title_text.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        main_title_text.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        let xAxis_title_text = d3.select(".xAxis-title-text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xAxis_title_text.attr("font-family", value);
        } else {
          xAxisSet["x_title_size"] = value;
          xAxis_title_text.attr("font-size", value);
        }
      } else {
        let xAxis_text = d3.selectAll(".xAxis-text");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xAxis_text.attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xAxis_text.attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        let yAxis_title_text = d3.select(".yAxis-title-text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yAxis_title_text.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yAxis_title_text.attr("font-size", value);
        }
      } else {
        let yAxis_text = d3.selectAll(".yAxis-text");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yAxis_text.attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yAxis_text.attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendColor, chartSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "chartSet") {
          legendColor.forEach(item => {
            if (item.name === chartSet.selectLeftValue) {
              item.color = `#${hex}`;
            }
          });
          this.setState(
            {
              shapeColor: `#${hex}`,
              legendColor: legendColor
            },
            () => {
              this.dominantSpecies();
            }
          );
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet
        });
        $(el).colpickHide();
      }
    });
  };

  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-xAxis-title",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#color-button-xAxis-text",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-yAxis-title",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#color-button-yAxis-text",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet",
          "chartSet",
          "line_color"
        );
      });
    }
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.degreePubSub);
  }

  dominantSpecies = () => {
    const {
      width,
      height,
      margin,
      xScale_max,
      yScale_max,
      xScale_min,
      yScale_min,
      chartData,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      shapeArr,
      legendColor
    } = this.state;

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "metabolicPathway")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#metabolicPathway").offset().left - $(".charts").offset().left;

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([xScale_min >= 0 ? 0 : xScale_min * 1.05, xScale_max * 1.05]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([yScale_min >= 0 ? 0 : yScale_min * 1.05, yScale_max * 1.05]);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(height - margin.top - margin.bottom));
    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSize(5)
      .tickSizeOuter(-(width - margin.left - margin.right));

    svg
      .append("g")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xAxisSet.x_text_color)
          .attr("font-size", xAxisSet.x_text_size)
          .attr("font-family", xAxisSet.x_title_font);
      });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .attr("class", "yAxis-container")
      .call(yAxis)
      .call(g => {
        g.selectAll("text")
          .attr("class", "yAxis-text")
          .attr("fill", yAxisSet.y_text_color)
          .attr("font-size", yAxisSet.y_text_size)
          .attr("font-family", yAxisSet.y_text_font);
      });

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left},${
          margin.top / 2
        })`
      )
      .append("text")
      .text(themeSet.main_title)
      .attr("class", "main-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.right) / 2 + margin.left / 2},${
          height - margin.bottom / 2 + 20
        })`
      )
      .append("text")
      .text(xAxisSet.x_title)
      .attr("class", "xAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "yAxis-title-container")
      .attr(
        "transform",
        `translate(${margin.left / 2},${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    chartData.forEach(item => {
      shapeArr.forEach(data => {
        if (data.name === item.group) {
          item["shape"] = data.shape;
        }
      });
      legendColor.forEach(data => {
        if (data.name === item.group) {
          item["color"] = data.color;
        }
      });
    });

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-detail")
      .data(chartData)
      .enter()
      .append("path")
      .attr("class", d => {
        return `circle-details-${stripscript(d.group)}`;
      })
      .attr(
        "d",
        d3
          .symbol()
          .type(d => {
            return symbolIcon[d.shape];
          })
          .size(30)
      )
      .attr("transform", (d, i) => {
        return `translate(${xScale(d.count)},${yScale(d.value)})`;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style("left", xScale(e.count) + 15 + offsetX + "px")
          .style("top", yScale(e.value) - 40 + "px");
        d3.select(".data-tips1").text(e.count);
        d3.select(".value-tips1").text(e.value);
        d3.select(".group-tips1").text(e.group);
      })
      .on("mouseout", function () {
        d3.select(".tips-content1").style("display", "none");
      });

    this.legendContainer(svg, chartSet.legend_pos, legendColor, shapeArr);
  };

  legendContainer = (svg, legend_pos, legendColor, shapeArr) => {
    const { width, margin } = this.state;

    if (legend_pos != "outside") {
      svg
        .append("path")
        .attr(
          "d",
          `M${width - margin.right - 150} ${margin.top}L${
            width - margin.right - 150
          } ${margin.top + 80}L${width - margin.right} ${margin.top + 80}`
        )
        .attr("stroke", "#000000")
        .attr("fill", "none");
    }

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${
          legend_pos == "outside"
            ? width - margin.right
            : width - margin.right - 160
        },${legend_pos == "outside" ? margin.top + 50 : margin.top})`
      );

    legendColor.forEach(item => {
      shapeArr.forEach(data => {
        if (item.name === data.name) {
          data["color"] = item.color;
        }
      });
    });

    legend_container
      .append("g")
      .attr("class", "legend-circle")
      .selectAll(".legend-circle-detail")
      .data(shapeArr)
      .enter()
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type(d => {
            return symbolIcon[d.shape];
          })
          .size(50)
      )
      .attr("transform", (d, i) => {
        return `translate(30,${30 + i * 30})`;
      })
      .attr("fill", d => {
        return d.color;
      });

    legend_container
      .append("g")
      .attr("class", "legend-text")
      .selectAll(".legend-text-detail")
      .data(shapeArr)
      .enter()
      .append("text")
      .text(d => {
        return d.name;
      })
      .attr("x", 40)
      .attr("y", (d, i) => {
        return 34 + i * 30;
      })
      .attr("font-size", "13px")
      .attr("text-anchor", "start")
      .attr("cursor", "pointer")
      .on("mouseover", e => {
        shapeArr.forEach(item => {
          if (e.name === item.name) {
            d3.selectAll(`.circle-details-${stripscript(e.name)}`).attr(
              "opacity",
              "1"
            );
          } else {
            d3.selectAll(`.circle-details-${stripscript(item.name)}`).attr(
              "opacity",
              "0.2"
            );
          }
        });
      })
      .on("mouseout", e => {
        d3.select(".circle-container").selectAll("path").attr("opacity", "1");
      });
  };

  submitClick = () => {
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/degree/", {
      project_id: this.state.project_id,
      chapter: chapter,
      base_record:
        this.state.base_record === "origin" ? null : this.state.base_record
    }).then(res => {
      if (res && res.data.code === 2000) {
        PubSub.publish("delRecordAnalysis", {
          analysisType: "diversity"
        });
        let index = store
          .getState()
          .paramData.param_record.findIndex(
            (item, i) => item.record === res.data.rnumber
          );
        if (
          res.data.is_async ||
          (res.data.is_async !== false && index === -1)
        ) {
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>
                记录号为：{res.data.rnumber}
              </span>
            </span>
          );
        } else {
          message.success(`分析成功，记录号为：${res.data.rnumber}`);
          this.setState({
            recordValue: res.data.rnumber
            // updateing: false
          });
          this.sequence({
            project_id: this.state.project_id,
            record: res.data.rnumber
          });
        }
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        message.error(res.data.message);
      }
      this.setState({
        updateing: false
      });
    });
  };

  // 获取绘图数据
  sequence = params => {
    this.setState({
      loading: true
    });
    handleFetchPostJson("imdiv/degree_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const { chartSet } = this.state;
          const shapeArr = [];
          const legendColor = [];
          const chartData = [...res.data.table.plot_data];
          const xScaleArr = [],
            yScaleArr = [],
            groupArr = [];
          chartData.forEach(item => {
            xScaleArr.push(item.count);
            yScaleArr.push(item.value);
            groupArr.push(item.group);
          });
          const xScale_max = d3.max(xScaleArr, d => {
            return d;
          });
          const xScale_min = d3.min(xScaleArr, d => {
            return d;
          });

          const yScale_max = d3.max(yScaleArr, d => {
            return d;
          });
          const yScale_min = d3.min(yScaleArr, d => {
            return d;
          });
          chartSet["selectLeftValue"] = [...new Set(groupArr)][0];
          const newGroup = [...new Set(groupArr)];
          newGroup.forEach((item, index) => {
            const obj = {},
              colorObj = {};
            obj["name"] = item;
            obj["shape"] = "circle";
            colorObj["name"] = item;
            colorObj["color"] = colorArr[index];
            shapeArr.push(obj);
            legendColor.push(colorObj);
          });

          this.setState(
            {
              xScale_max: xScale_max,
              yScale_max: yScale_max,
              selectLeftArr: [...new Set(groupArr)],
              chartSet: chartSet,
              shapeArr: shapeArr,
              legendColor: legendColor,
              chartData: chartData,
              xScale_min: xScale_min,
              yScale_min: yScale_min
            },
            () => {
              this.resizeChange();
            }
          );
        }

        const table_data = res.data.table.table_data
          ? [...res.data.table.table_data]
          : [];
        const originalResponse = dataReorganization(table_data);
        this.setState(
          {
            base_record:
              res.data.base_record == null ? "origin" : res.data.base_record,
            treat_detail: res.data.treat_detail ? res.data.treat_detail : [],
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            dataSource: originalResponse.data,
            loading: false,
            reSet: true
          },
          () => {
            this.setState({
              reSet: false
            });
          }
        );
      } else if (res.data.code === 4009) {
        message.warning(`${res.data.message}！`);
      } else {
        this.state.message_tip = true;
        message.error(res.data.message);
      }
    });
  };

  recordSelect = value => {
    let params = {
      project_id: this.state.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.sequence(params);
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const svg = document.querySelector("#metabolicPathway");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "度分布",
      type: type,
      size: [this.state.width, this.state.height]
    })
      .then(res => {
        if (res.data.errMsg === "ok") {
          window.location.href = res.data.file_url;
        } else {
          message.error("下载失败！");
        }
      })
      .catch(err => {
        message.error("下载失败！");
      });
  };

  storageButton = () => {
    const { project_id, recordValue, width, height } = this.state;
    const svg = document.querySelector("#metabolicPathway");
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: project_id,
        record_id: recordValue,
        chapter: long_chapter
      },
      args_info: {
        source: xml,
        prefix: "度分布",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      selectLeftArr,
      shapeColor,
      recordArr,
      base_record,
      newPlan,
      recordValue,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      submitDisable
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="度分布"
          // detail={{ ...this.props.param_data.callbackParams }}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div style={{ marginBottom: "15px" }}>
                  <AnalysisRecordComponent
                    {...{
                      refresh: true,
                      long_chapter: long_chapter,
                      chapter: chapter,
                      newPlan: newPlan,
                      recordValue: recordValue,
                      project_id: this.state.project_id,
                      recordSelect: this.recordSelect,
                      exportFile: this.exportFile,
                      exportArr: exportArr,
                      rename: false,
                      qzv: false,
                      analysisType: "diversity"
                    }}
                  />
                </div>
                <div className="project-overview-other chart-container">
                  <div className="charts">
                    <div className="tips-content1">
                      <div>
                        <span>count</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>value</span>
                        <span className="value-tips1"></span>
                      </div>
                      <div>
                        <span>group</span>
                        <span className="group-tips1"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="度分布统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="度分布统计表"
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={this.state.isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={dominantSpecies_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={base_record}
                      selectOptionsArr={recordArr}
                      labelName="分析数据"
                      selectChange={value =>
                        this.selectChange("base_record", value)
                      }
                      isValue={true}
                      isSplitParams={true}
                      isdropdownMatchSelectWidth={true}
                      tipContents='该分析数据来自于"关联网络的构建"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />
                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />
                  </div>
                </div>
                <div className="button-container">
                  {submitDisable ? (
                    <div className="form-content-button-disabled">运行</div>
                  ) : updateing ? (
                    <div className="form-content-button">
                      <Icon type="loading" /> 运行中
                    </div>
                  ) : (
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  )}
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <MultiSelectComponent
                          {...{
                            labelName: "点的形状",
                            selectLeftValue: chartSet.selectLeftValue,
                            selectRightValue: chartSet.selectRightValue,
                            selectLeftArr: selectLeftArr,
                            selectRightArr: symbolArr,
                            selectContainer: {
                              margin: "15px 0"
                            },
                            selectLeftChange: this.selectLeftChange,
                            selectRightChange: this.selectRightChange,
                            selectLeftStyle: {
                              fontWeight: "normal"
                            },
                            selectRightStyle: {
                              fontWeight: "normal"
                            }
                          }}
                        />
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={shapeColor}
                            color_button={"color-button-chartSet"}
                            label_name="图表颜色"
                          />

                          <RadioComponent
                            radioArr={[
                              { value: "outside", name: "外部" },
                              { value: "inside", name: "内部" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图例位置"
                            radioChartChange={this.radioChartChange}
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="文本样式"
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "themeSet",
                              "main_title"
                            )
                          }
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(value, type, "themeSet");
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
                          isValue={true}
                          inputValue={xAxisSet.x_title}
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button={"color-button-xAxis-text"}
                          type="tag"
                          isRotate={false}
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "xAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
                          isValue={true}
                          inputValue={yAxisSet.y_title}
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button={"color-button-yAxis-text"}
                          type="tag"
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "yAxisSet",
                              "tag"
                            );
                          }}
                        />
                      </div>
                    </Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default DegreeDistr;
