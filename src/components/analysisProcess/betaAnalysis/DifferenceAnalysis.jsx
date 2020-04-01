import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { removeColPickMethod } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  ColpickComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { differenceAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class DifferenceAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        line_color: "#000000"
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

      width: 0,
      height: 0,
      margin: {
        top: 100,
        right: 50,
        bottom: 100,
        left: 100
      },
      linesWidth: 20, //箱线图的上边线与下边线定义的宽度值
      rectWidth: 40, //中间矩形的宽度值
      yScale_max: 0,
      allGroup: [],
      chartData: [
        {
          group: "A (n=28)",
          matrix: [1, 0.9, 0.5, 0.4, 0.2],
          otherSpot: [1.2, 0.1]
        },
        {
          group: "B (n=64)",
          matrix: [2, 1.8, 1.5, 1.4, 1.2],
          otherSpot: [0.8, 0.9]
        },
        {
          group: "C (n=64)",
          matrix: [3, 2.8, 2.6, 2.3, 2.2],
          otherSpot: [1.2, 1.4]
        },
        {
          group: "D (n=64)",
          matrix: [4, 3.7, 3.6, 3.4, 3.2],
          otherSpot: [2.3, 2.5]
        }
      ]
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const { chartData } = this.state;
    const allValue = [],
      allGroup = [];
    chartData.forEach(item => {
      let obj = {};
      obj["x"] = item.group;
      obj["y1"] = item.matrix[0];
      obj["y2"] = item.matrix[1];
      obj["y3"] = item.matrix[2];
      obj["y4"] = item.matrix[3];
      obj["y5"] = item.matrix[4];
      item["boxValue"] = obj;
      allGroup.push(item.group);
      item.matrix.forEach(data => {
        allValue.push(data);
      });
    });

    const yScale_max = d3.max(allValue, d => {
      return d;
    });
    this.setState(
      {
        yScale_max: yScale_max,
        allGroup: allGroup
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
            height: clientHeight * 0.85
          },
          () => {
            // this.differenceAnalysis();
          }
        );
      }
    }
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
    const { themeSet, xAxisSet, yAxisSet, chartSet } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          d3.select(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          // this.differenceAnalysis();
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
  }

  differenceAnalysis = () => {
    const {
      chartData,
      width,
      height,
      yScale_max,
      allGroup,
      margin,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet
    } = this.state;
    d3.selectAll(".charts")
      .select("svg")
      .remove();
    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "createNetwork")
      .attr("width", width)
      .attr("height", height);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([0, yScale_max + 0.5]);

    const xScale = d3
      .scaleBand()
      .domain(allGroup)
      .rangeRound([margin.left, width - margin.right])
      .padding(0);

    const yAxis = d3
      .axisLeft(yScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(0);

    const xAxis = d3
      .axisBottom(xScale)
      .ticks(6)
      .tickPadding(6)
      .tickSizeOuter(0);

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
        `translate(${margin.left / 2},${(height - margin.top) / 2 +
          margin.bottom / 2}) rotate(-90)`
      )
      .append("text")
      .text(yAxisSet.y_title)
      .attr("class", "yAxis-title-text")
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font);

    const circleSpotArr = [];
    chartData.forEach(item => {
      let obj = {};
      obj["x"] = xScale(item.boxValue["x"]) + xScale.bandwidth() / 2;
      obj["y1"] = yScale(item.boxValue["y1"]);
      obj["y2"] = yScale(item.boxValue["y2"]);
      obj["y3"] = yScale(item.boxValue["y3"]);
      obj["y4"] = yScale(item.boxValue["y4"]);
      obj["y5"] = yScale(item.boxValue["y5"]);
      item["boxSpot"] = obj;
      item.otherSpot.forEach(data => {
        let circle_obj = {};
        circle_obj["x"] = xScale(item.boxValue["x"]) + xScale.bandwidth() / 2;
        circle_obj["y"] = yScale(data);
        circleSpotArr.push(circle_obj);
      });
    });

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll("circle-detail")
      .data(circleSpotArr)
      .enter()
      .append("circle")
      .attr("fill", chartSet.line_color)
      .attr("cx", d => {
        return d.x;
      })
      .attr("r", "3")
      .attr("cy", 0)
      .transition()
      .duration(1000)
      .attr("cy", d => {
        return d.y;
      });

    let box_container = svg.append("g").attr("class", "box-container");
    chartData.forEach(item => {
      this.drawBoxMethods(box_container, item.boxSpot);
    });
  };

  drawBoxMethods = (box_container, item) => {
    const { linesWidth, rectWidth } = this.state;
    const lineArr = [];

    //计算其余各点的坐标点
    //line1 最上方的直线

    lineArr[0] = {
      drop1: {
        x: item.x - linesWidth,
        y: item.y1
      },
      drop2: {
        x: item.x + linesWidth,
        y: item.y1
      }
    };

    //line2 最下方的直线
    lineArr[1] = {
      drop1: {
        x: item.x - linesWidth,
        y: item.y5
      },
      drop2: {
        x: item.x + linesWidth,
        y: item.y5
      }
    };

    //line3 上方的竖线
    lineArr[2] = {
      drop1: {
        x: item.x,
        y: item.y1
      },
      drop2: {
        x: item.x,
        y: item.y2
      }
    };

    //line4 下方的竖线
    lineArr[3] = {
      drop1: {
        x: item.x,
        y: item.y4
      },
      drop2: {
        x: item.x,
        y: item.y5
      }
    };

    //line5中间的横线
    lineArr[4] = {
      drop1: {
        x: item.x - rectWidth,
        y: item.y3
      },
      drop2: {
        x: item.x + rectWidth,
        y: item.y3
      }
    };

    //path
    const pathDrop = {
      drop1: {
        x: item.x + rectWidth,
        y: item.y2
      },
      drop2: {
        x: item.x - rectWidth,
        y: item.y2
      },
      drop3: {
        x: item.x - rectWidth,
        y: item.y4
      },
      drop4: {
        x: item.x + rectWidth,
        y: item.y4
      },
      drop5: {
        x: item.x + rectWidth,
        y: item.y2
      }
    };

    box_container
      .append("path")
      .attr(
        "d",
        `M${pathDrop.drop1.x},${0}L${pathDrop.drop2.x},${0}L${
          pathDrop.drop3.x
        },${0}L${pathDrop.drop4.x},${0}L${pathDrop.drop5.x},${0}L${
          pathDrop.drop1.x
        },${0}${this.getPathMethodsOrigin(lineArr)}`
      )
      .transition()
      .duration(1500)
      .attr(
        "d",
        `M${pathDrop.drop1.x},${pathDrop.drop1.y}L${pathDrop.drop2.x},${
          pathDrop.drop2.y
        }L${pathDrop.drop3.x},${pathDrop.drop3.y}L${pathDrop.drop4.x},${
          pathDrop.drop4.y
        }L${pathDrop.drop5.x},${pathDrop.drop5.y}L${pathDrop.drop1.x},${
          pathDrop.drop1.y
        }${this.getPathMethods(lineArr)}`
      )
      .attr("stroke", this.state.chartSet.line_color)
      .attr("stroke-width", 1)
      .attr("fill", "#ffffff")
      .style("cursor", "pointer");
  };

  //返回字符串路径
  getPathMethods = lineArr => {
    let pathStr = "";
    lineArr.map(item => {
      pathStr += `M${item.drop1.x},${item.drop1.y}L${item.drop2.x},${item.drop2.y}`;
    });
    return pathStr;
  };

  getPathMethodsOrigin = lineArr => {
    let pathStr = "";
    lineArr.map(item => {
      pathStr += `M${item.drop1.x},${0}L${item.drop2.x},${0}`;
    });
    return pathStr;
  };

  render() {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="Beta多样性分析"
          secondTitle="组间差异显著性分析"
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
                  <div className="charts"></div>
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
                  <CollapseComponent collapseData={differenceAnalysis_data} />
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
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <ColpickComponent
                            bg_color={chartSet.line_color}
                            color_button={"color-button-chartSet"}
                            label_name="图表颜色"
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
export default DifferenceAnalysis;
