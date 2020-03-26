import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import "../../../style/InteStripBarplot";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { removeColPickMethod } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectIconColumnComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import { differentialPathway_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class DifferentialPathway extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        color_name: "first_color"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_text_size: "12",
        x_text_font: "Arial",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_text_size: "12",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },

      /*
      


      */
      width: 0,
      height: 0,
      margin: {
        top: 100,
        right: 240,
        bottom: 100,
        left: 120
      },
      chartData: [
        {
          group: "MBa",
          matrix: [
            [
              "smaples",
              "other",
              "klebsiella",
              "Leptothrix",
              "Stenotrophomonas",
              "Akkermansia",
              "Pseudomonas",
              "Proteus",
              "Herbaspirillum",
              "Parabacteroides",
              "unclassified enterobacteriaceae",
              "Bacteroides"
            ],
            ["A1", 200, 0, 100, 50, 60, 10, 200, 10, 60, 200, 0],
            ["A2", 100, 200, 300, 400, 500, 0, 0, 500, 70, 900, 200],
            ["A3", 0, 600, 0, 50, 600, 900, 0, 100, 400, 500, 0],
            ["A4", 0, 500, 200, 500, 200, 0, 200, 10, 300, 40, 200.343],
            [
              "A5",
              92.34,
              43.3,
              567.43,
              53.32,
              100.345,
              0,
              122.344,
              21.453,
              122.545,
              664.23,
              55.33
            ]
          ]
        },
        {
          group: "MBb",
          matrix: [
            [
              "smaples",
              "other",
              "klebsiella",
              "Leptothrix",
              "Stenotrophomonas",
              "Akkermansia",
              "Pseudomonas",
              "Proteus",
              "Herbaspirillum",
              "Parabacteroides",
              "unclassified enterobacteriaceae",
              "Bacteroides"
            ],
            ["B1", 0, 100, 0, 50, 60, 0, 200, 100, 0, 200, 0],
            ["B2", 100, 200, 0, 0, 0, 200, 0, 0, 700, 0, 200],
            ["B3", 200, 60, 0, 500, 0, 0, 200, 100, 0, 500, 0],
            ["B4", 0, 500, 0, 0, 0, 600, 0, 0, 300, 0, 0],
            [
              "B5",
              92.34,
              43.3,
              567.43,
              53.32,
              0,
              433.22,
              122.344,
              0,
              122.545,
              0,
              0
            ]
          ]
        },
        {
          group: "MBt",
          matrix: [
            [
              "smaples",
              "other",
              "klebsiella",
              "Leptothrix",
              "Stenotrophomonas",
              "Akkermansia",
              "Pseudomonas",
              "Proteus",
              "Herbaspirillum",
              "Parabacteroides",
              "unclassified enterobacteriaceae",
              "Bacteroides"
            ],
            ["T1", 0, 0, 80, 50, 600, 10, 200, 0, 600, 0, 80],
            ["T2", 100, 200, 300, 0, 500, 200, 400, 0, 700, 0, 200],
            ["T3", 0, 600, 0, 500, 0, 900, 20, 100, 0, 50, 100],
            ["T4", 100, 500, 200, 500, 0, 600, 200, 0, 300, 0, 200.343],
            [
              "T5",
              92.34,
              43.3,
              567.43,
              53.32,
              100.345,
              0,
              0,
              21.453,
              122.545,
              0,
              55.33
            ]
          ]
        },
        {
          group: "MBf",
          matrix: [
            [
              "smaples",
              "other",
              "klebsiella",
              "Leptothrix",
              "Stenotrophomonas",
              "Akkermansia",
              "Pseudomonas",
              "Proteus",
              "Herbaspirillum",
              "Parabacteroides",
              "unclassified enterobacteriaceae",
              "Bacteroides"
            ],
            ["F1", 0, 0, 80, 500, 600, 0, 20, 0, 600, 200, 0],
            ["F2", 100, 0, 30, 400, 500, 20, 40, 500, 70, 0, 0],
            ["F3", 0, 600, 10, 500, 600, 900, 200, 0, 40, 500, 100],
            ["F4", 100, 50, 200, 9, 0, 0, 0, 100, 300, 400, 0],
            [
              "F5",
              92.34,
              43.3,
              0,
              53.32,
              0,
              433.22,
              0,
              21.453,
              122.545,
              0,
              55.33
            ]
          ]
        }
      ]
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const chartData = this.state.chartData;
    const chart_columns = [...chartData[0].matrix[0]],
      samples = [],
      newDataArr = [],
      groupArr = [],
      groupName = [],
      groupAndSamples = [];
    chart_columns.splice(0, 1);
    chartData.forEach(item => {
      let obj = {};
      obj["group"] = item.group;
      obj["length"] = item.matrix.length - 1;
      groupArr.push(obj);
      item.matrix.forEach((data, index) => {
        let object = [];
        if (index !== 0) {
          samples.push(data[0]);
          let dataBackup = [...data];
          dataBackup.splice(0, 1);
          newDataArr.push(dataBackup);
          groupName.push(item.group);

          object["sample"] = data[0];
          object["group"] = item.group;

          groupAndSamples.push(object);
        }
      });
    });

    const sumArr = [];
    newDataArr.forEach(item => {
      let sum = item.reduce(function(prev, cur) {
        return prev + cur;
      }, 0);
      sumArr.push(sum);
    });
    const maxScale = d3.max(sumArr, item => {
      return item;
    });

    this.setState(
      {
        samples: samples,
        chart_columns: chart_columns,
        newDataArr: newDataArr,
        maxScale: maxScale,
        groupArr: groupArr,
        groupName: [...new Set(groupName)],
        groupAndSamples: groupAndSamples
      },
      () => {
        this.resizeChange();
      }
    );
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9,
            height: clientHeight * 0.9
          },
          () => {
            this.createDifferentialPathway();
          }
        );
      }
    }
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.createDifferentialPathway();
  };

  inputChartChange = (value, obj_name, name) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.select(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.select(".xAxis-title-text").text(value);
    } else if (obj_name === "yAxisSet") {
      yAxisSet[name] = value;
      d3.select(".yAxis-title-text").text(value);
    } else {
      legendSet[name] = value;
      d3.select(".legend-title-text").text(value);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;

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
    } else if (obj_name === "yAxisSet") {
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
    } else {
      if (style === "title") {
        let legend_title_text = d3.select(".legend-title-text");
        if (type === "font") {
          legendSet["legend_title_font"] = value;
          legend_title_text.attr("font-family", value);
        } else {
          legendSet["legend_title_size"] = value;
          legend_title_text.attr("font-size", value);
        }
      } else {
        let legend_text = d3.selectAll(".legend-text-detail");
        if (type === "font") {
          legendSet["legend_text_font"] = value;
          legend_text.attr("font-family", value);
        } else {
          legendSet["legend_text_size"] = value;
          legend_text.attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.select(".xAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xAxis-text").attr("fill", `#${hex}`);
          }
        } else if (obj_name === "yAxisSet") {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.select(".yAxis-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yAxis-text").attr("fill", `#${hex}`);
          }
        } else {
          legendSet[name] = `#${hex}`;
          if (name === "legend_title_color") {
            d3.select(".legend-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".legend-text-detail").attr("fill", `#${hex}`);
          }
        }
        this.setState({
          themeSet: themeSet,
          xAxisSet: xAxisSet,
          yAxisSet: yAxisSet,
          legendSet: legendSet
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

    if (key.includes("legendSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-legend-title",
          "legendSet",
          "legend_title_color"
        );
        this.bindColpickMethods(
          "#color-button-legend-text",
          "legendSet",
          "legend_text_color"
        );
      });
    }
  };

  createDifferentialPathway = () => {
    const {
      width,
      height,
      margin,
      maxScale,
      newDataArr,
      samples,
      chart_columns,
      groupName,
      groupArr,
      groupAndSamples,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;

    const colorArr = valueArr[chartSet.color_name];

    d3.selectAll(".bar-container")
      .select("svg")
      .remove();
    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "differentialPathway-plot")
      .attr("width", width)
      .attr("height", height);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, maxScale + 1000]);

    const xScale = d3
      .scaleBand()
      .domain(samples)
      .rangeRound([margin.left, width - margin.right])
      .padding(0);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickSizeOuter(-(width - margin.left - margin.right));
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickSize(0)
      .tickPadding(30)
      .tickSizeOuter(-(height - margin.top - margin.bottom));

    //计算出目前矩形所处的位置y轴的位置以及高度
    const newDrawDataArr = [];
    newDataArr.forEach((item, index) => {
      newDrawDataArr[index] = [];
      item.forEach((data, i) => {
        let sumArr = item.slice(0, i + 1);
        let sum = sumArr.reduce((prev, cur) => {
          return prev + cur;
        }, 0);
        newDrawDataArr[index].push(sum);
      });
    });

    //计算图中所有矩形的位置的坐标点
    const allSpotArr = [];
    newDrawDataArr.forEach((item, index) => {
      item.forEach((data, i) => {
        let obj = {};
        obj["x"] = xScale(samples[index]);
        obj["width"] = xScale.bandwidth();
        obj["y"] = yScale(data);
        obj["height"] =
          i == 0
            ? yScale(0) - yScale(data)
            : yScale(item[i - 1]) - yScale(data);
        obj["colorIndex"] = i;
        obj["sample"] = samples[index];
        obj["column"] = chart_columns[i];
        obj["value"] = newDataArr[index][i];
        allSpotArr.push(obj);
      });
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
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 +
          margin.left},${margin.top / 2})`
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
        `translate(${(width - margin.right) / 2 + margin.left / 2},${height -
          margin.bottom / 2 +
          20})`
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
        `translate(${margin.left / 2},${height / 2}) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    svg
      .append("g")
      .attr("class", "bar-container")
      .selectAll(".bar-detail")
      .data(allSpotArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", yScale(0))
      .attr("height", 0)
      .attr("width", d => {
        return d.width;
      })
      .attr("cursor", "pointer")
      .on("mouseover", d => {
        d3.select(".tool-tips")
          .style("visibility", "visible")
          .style("border-color", colorArr[d.colorIndex])
          .select(".tips-title")
          .text(d.sample);
        d3.select(".color-circle").style("background", colorArr[d.colorIndex]);
        d3.select(".tips-name").text(d.column + ":");
        d3.select(".tips-value").text(d.value);
      })
      .on("mousemove", d => {
        d3.select(".tool-tips")
          .style("top", d.y + "px")
          .style("left", d.x + xScale.bandwidth() + "px");
      })
      .on("mouseout", () => {
        d3.select(".tool-tips").style("visibility", "hidden");
      })
      .transition()
      .duration(1000)
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("fill", d => {
        return colorArr[d.colorIndex];
      });

    //计算分组之间竖线的位置
    const lengthArr = [],
      groupArrBackup = [...groupArr];
    groupArrBackup.forEach(item => {
      lengthArr.push(item.length);
    });
    groupArrBackup.forEach((item, index) => {
      item["lengthSum"] = lengthArr.slice(0, index + 1).reduce((prev, curr) => {
        return prev + curr;
      }, 0);
    });
    const lineSpot = [];
    groupArrBackup.pop();
    groupArrBackup.forEach(item => {
      let obj = {};
      obj["x1"] = xScale(samples[item.lengthSum]);
      obj["y1"] = yScale(0);
      obj["x2"] = xScale(samples[item.lengthSum]);
      obj["y2"] = margin.top;
      lineSpot.push(obj);
    });
    svg
      .append("g")
      .attr("class", "line-conatiner")
      .selectAll("line")
      .data(lineSpot)
      .enter()
      .append("line")
      .attr("x1", d => {
        return d.x1;
      })
      .attr("y1", d => {
        return d.y1;
      })
      .attr("x2", d => {
        return d.x2;
      })
      .attr("y2", d => {
        return d.y2;
      })
      .attr("stroke-width", "2")
      .attr("stroke", "#000000");

    //分组的bar
    const groupSpot = [];
    groupAndSamples.forEach(item => {
      let obj = {};
      obj["x"] = xScale(item.sample);
      obj["y"] = yScale(0) + 5;
      obj["width"] = xScale.bandwidth();
      obj["height"] = 20;
      obj["color"] = colorArr[groupName.indexOf(item.group)];
      groupSpot.push(obj);
    });

    svg
      .append("g")
      .attr("class", "group-container")
      .selectAll("group-detail")
      .data(groupSpot)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.height;
      })
      .attr("width", d => {
        return d.width;
      })
      .attr("fill", d => {
        return d.color;
      })
      .attr("stroke", "#ffffff")
      .attr("stroke-width", "0");

    // 以下是图例
    let legend_container = svg
      .append("g")
      .attr(
        "transform",
        `translate(${width - margin.right + 20},${margin.top})`
      )
      .attr("class", "lengend-container");

    legend_container
      .selectAll(".legend-detail")
      .data(chart_columns)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => {
        return i * 15;
      })
      .attr("height", 8)
      .attr("width", 15)
      .attr("fill", (d, i) => {
        return colorArr[i];
      });

    legend_container
      .selectAll(".legend-text-detail")
      .data(chart_columns)
      .enter()
      .append("text")
      .attr("class", "legend-text-detail")
      .text(d => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, i) => {
        return i * 15 + 8;
      })
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_text_color)
      .attr("font-family", legendSet.legend_text_font)
      .attr("font-size", legendSet.legend_text_size);

    legend_container
      .append("g")
      .attr("class", "legend-title-container")
      .attr("transform", `translate(0,-10)`)
      .append("text")
      .attr("class", "legend-title-text")
      .text(legendSet.legend_title)
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_title_color)
      .attr("font-family", legendSet.legend_title_font)
      .attr("font-size", legendSet.legend_title_size);

    let group_legend_container = legend_container
      .append("g")
      .attr("transform", "translate(0,250)");
    group_legend_container
      .selectAll("group-legend-detail")
      .data(groupName)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => {
        return i * 15;
      })
      .attr("height", 8)
      .attr("width", 15)
      .attr("fill", (d, i) => {
        return colorArr[i];
      });

    group_legend_container
      .selectAll("group-legend-text")
      .data(groupName)
      .enter()
      .append("text")
      .attr("class", "legend-text-detail")
      .text(d => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, i) => {
        return i * 15 + 8;
      })
      .attr("text-anchor", "start")
      .attr("fill", legendSet.legend_text_color)
      .attr("font-family", legendSet.legend_text_font)
      .attr("font-size", legendSet.legend_text_size);
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  render() {
    const { chartSet, themeSet, xAxisSet, yAxisSet, legendSet } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="差异通路的物种组成"
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content">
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
                <div
                  className="project-overview chart-container"
                  style={{
                    height: "500px",
                    overflow: "auto",
                    marginTop: "10px"
                  }}
                >
                  <div className="charts">
                    <div className="bar-container"></div>
                    <div className="tool-tips">
                      <div>
                        <div className="tips-title"></div>
                        <div className="tips-detail">
                          <span className="color-circle"></span>
                          <span className="tips-name"></span>
                          <span className="tips-value"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview"></div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={differentialPathway_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview"></div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    onClick={this.submitClick}
                  >
                    运行
                  </div>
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
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconColumnComponent
                            value={chartSet.color_name}
                            labelName="图表颜色"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "color_name"
                              )
                            }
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
                      {" "}
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={xAxisSet.x_title_color}
                          color_button={"color-button-xAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "xAxisSet", "x_title")
                          }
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
                      {" "}
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={yAxisSet.y_title_color}
                          color_button={"color-button-yAxis-title"}
                          inputChartChange={value =>
                            this.inputChartChange(value, "yAxisSet", "y_title")
                          }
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
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent
                          modalTitle="标题样式"
                          bg_color={legendSet.legend_title_color}
                          color_button={"color-button-legend-title"}
                          inputChartChange={value =>
                            this.inputChartChange(
                              value,
                              "legendSet",
                              "legend_title"
                            )
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
                              "title"
                            );
                          }}
                        />

                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button={"color-button-legend-text"}
                          type="tag"
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type) => {
                            this.selecteOtherChange(
                              value,
                              type,
                              "legendSet",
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
export default DifferentialPathway;
