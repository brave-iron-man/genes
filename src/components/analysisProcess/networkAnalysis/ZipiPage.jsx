import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  SelectIconColumnComponent,
  SelectAnalysisComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { zipiPage_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";
import { removeColPickMethod } from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import $ from "jquery";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class ZipiPage extends Component {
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
        right: 180,
        bottom: 100,
        left: 100
      },
      yScale_max: 0,
      xScale_max: 0,
      yScale_min: 0,
      max_size: 0,
      max_r: 5,
      chartData: [
        {
          group: "Bacteroidetes",
          zi_value: 2,
          pi_value: 0.1,
          size: 1000
        },
        {
          group: "Proteobacteria",
          zi_value: 1,
          pi_value: 0.15,
          size: 1008
        },
        {
          group: "Firmicutes",
          zi_value: 3,
          pi_value: 0.25,
          size: 1010
        },
        {
          group: "Verrucomicrobia",
          zi_value: 1.5,
          pi_value: 0.28,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: 1.25,
          pi_value: 0.3,
          size: 1038
        },
        {
          group: "Acidobacteria",
          zi_value: 1.02,
          pi_value: 0.35,
          size: 1138
        },
        {
          group: "Cyanobacteria",
          zi_value: 1.19,
          pi_value: 0.4,
          size: 1138
        },
        {
          group: "Verrucomicrobia",
          zi_value: -1.2,
          pi_value: 0.45,
          size: 1008
        },
        {
          group: "Actinobacteria",
          zi_value: -1.25,
          pi_value: 0.58,
          size: 1098
        },
        {
          group: "Acidobacteria",
          zi_value: -1.02,
          pi_value: 0.6,
          size: 1008
        },
        {
          group: "Cyanobacteria",
          zi_value: -1.19,
          pi_value: 0.7,
          size: 1138
        },

        {
          group: "Bacteroidetes",
          zi_value: -2.3,
          pi_value: 0.39,
          size: 1010
        },
        {
          group: "Proteobacteria",
          zi_value: -1,
          pi_value: 0.25,
          size: 1108
        },
        {
          group: "Firmicutes",
          zi_value: -1,
          pi_value: 0.25,
          size: 1010
        },
        {
          group: "Verrucomicrobia",
          zi_value: -1.5,
          pi_value: 0.68,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: -1.25,
          pi_value: 0.32,
          size: 1028
        },
        {
          group: "Acidobacteria",
          zi_value: -1.02,
          pi_value: 0.65,
          size: 1138
        },
        {
          group: "Cyanobacteria",
          zi_value: -1.19,
          pi_value: 0.4,
          size: 1108
        },
        {
          group: "Verrucomicrobia",
          zi_value: -0.2,
          pi_value: 0.55,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: -1.05,
          pi_value: 0.58,
          size: 1008
        },
        {
          group: "Acidobacteria",
          zi_value: -1.12,
          pi_value: 0.65,
          size: 1018
        },
        {
          group: "Cyanobacteria",
          zi_value: -2.19,
          pi_value: 0.47,
          size: 1038
        },
        {
          group: "Cyanobacteria",
          zi_value: 1.19,
          pi_value: 0.1,
          size: 1108
        },
        {
          group: "Verrucomicrobia",
          zi_value: -2,
          pi_value: 0.1,
          size: 1018
        },
        {
          group: "Actinobacteria",
          zi_value: 3.05,
          pi_value: 0.1,
          size: 1008
        },
        {
          group: "Acidobacteria",
          zi_value: -1.12,
          pi_value: 0.1,
          size: 1018
        },
        {
          group: "Cyanobacteria",
          zi_value: 0.19,
          pi_value: 0.1,
          size: 1038
        }
      ]
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const { chartData } = this.state;
    const groupArr = [],
      xScaleArr = [],
      yScaleArr = [],
      sizeArr = [];
    chartData.forEach(item => {
      groupArr.push(item.group);
      xScaleArr.push(item.pi_value);
      yScaleArr.push(item.zi_value);
      sizeArr.push(item.size);
    });

    const yScale_max = d3.max(yScaleArr, d => {
      return d;
    });

    const xScale_max = d3.max(xScaleArr, d => {
      return d;
    });

    const yScale_min = d3.min(yScaleArr, d => {
      return d;
    });

    const max_size = d3.max(sizeArr, d => {
      return d;
    });

    this.setState(
      {
        groupArr: [...new Set(groupArr)],
        yScale_max: yScale_max,
        xScale_max: xScale_max,
        yScale_min: yScale_min,
        max_size: max_size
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
            height: clientHeight
          },
          () => {
            // this.zipiPage();
          }
        );
      }
    }
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    // this.zipiPage();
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
    const { themeSet, xAxisSet, yAxisSet } = this.state;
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
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  zipiPage = () => {
    const {
      width,
      height,
      margin,
      xScale_max,
      yScale_min,
      yScale_max,
      chartData,
      groupArr,
      max_size,
      max_r,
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

    const xScale = d3
      .scaleLinear()
      .range([margin.left, width - margin.right])
      .domain([0, xScale_max + 0.1]);

    const yScale = d3
      .scaleLinear()
      .range([height - margin.bottom, margin.top])
      .domain([yScale_min - 1, yScale_max + 1]);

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

    svg
      .append("g")
      .attr("class", "circle-container")
      .selectAll(".circle-details")
      .data(chartData)
      .enter()
      .append("circle")
      .attr("class", d => {
        return `circle-details-${d.group}`;
      })
      .attr("cx", d => {
        return xScale(d.pi_value);
      })
      .attr("cy", d => {
        return yScale(d.zi_value);
      })
      .attr("r", d => {
        return (d.size * max_r) / max_size;
      })
      .attr("fill", d => {
        return valueArr[chartSet.color_name][groupArr.indexOf(d.group)];
      });

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr("transform", `translate(${width - margin.right}, ${margin.top})`);

    legend_container
      .append("g")
      .selectAll(".legend-circle-detail")
      .data(groupArr)
      .enter()
      .append("circle")
      .attr("cx", 50)
      .attr("cy", (d, i) => {
        return 40 + 20 * i;
      })
      .attr("r", "6")
      .attr("fill", (d, i) => {
        return valueArr[chartSet.color_name][i];
      });

    legend_container
      .append("g")
      .selectAll(".legend-text-detail")
      .data(groupArr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 65)
      .attr("y", (d, i) => {
        return 40 + 20 * i + 4;
      })
      .on("mouseover", e => {
        groupArr.forEach(item => {
          if (e === item) {
            d3.selectAll(`.circle-details-${e}`).attr("opacity", "1");
          } else {
            d3.selectAll(`.circle-details-${item}`).attr("opacity", "0.1");
          }
        });
      })
      .on("mouseout", e => {
        d3.select(".circle-container")
          .selectAll("circle")
          .attr("opacity", "1");
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("cursor", "pointer");
  };

  render() {
    const { chartSet, themeSet, xAxisSet, yAxisSet } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="关联网络分析"
          secondTitle="优势物种子网络展示"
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
                  <CollapseComponent collapseData={zipiPage_data} />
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

export default ZipiPage;
