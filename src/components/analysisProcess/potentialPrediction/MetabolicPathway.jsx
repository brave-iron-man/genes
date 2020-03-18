import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message, Radio } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  CheckboxComponent,
  RadioComponent,
  InputAddonAnalysisComponent,
  SelectIconColumnComponent,
  valueArr
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { metabolicPathway_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import $ from "jquery";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class MetabolicPathway extends Component {
  constructor(props) {
    super(props);
    this.state = {
      downloadOptions: [],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",

      reSet: false,
      loading: false,
      // treat: "",
      // treat_list: [],
      database: "KEGG",
      plot_type: "occur",
      chartSet: {
        color_name: "first_color"
        // style: true,
        // bar_width: "0.8",
        // legend_pos: "right"
      },
      themeSet: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "13",
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "13",
        x_text_size: "13",
        x_text_font: "Arial",
        x_text_rotate: "0",
        x_title_color: "#000000",
        x_text_color: "#000000"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "13",
        y_text_size: "13",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },

      /*
      
      
      
      */

      width: 0,
      height: 0,
      margin: {
        top: 100,
        bottom: 100,
        left: 200,
        right: 100
      },
      scale: 5,
      lineHeight: 2,
      cellHeight: 15,
      newChartData: [],
      chartData: [
        {
          group: "A",
          detail: [
            {
              name: "one",
              value: 2
            },
            {
              name: "two",
              value: 3
            },
            {
              name: "three",
              value: 2
            },
            {
              name: "four",
              value: 4
            }
          ]
        },
        {
          group: "B",
          detail: [
            {
              name: "five",
              value: 6
            },
            {
              name: "six",
              value: 8
            },
            {
              name: "seven",
              value: 3
            },
            {
              name: "eight",
              value: 4
            }
          ]
        },
        {
          group: "C",
          detail: [
            {
              name: "five-ff",
              value: 4
            },
            {
              name: "six-32",
              value: 1
            },
            {
              name: "seven-12",
              value: 5
            },
            {
              name: "eight-44",
              value: 2
            }
          ]
        },
        {
          group: "D",
          detail: [
            {
              name: "sasfive-ff",
              value: 10
            },
            {
              name: "sixas-32",
              value: 9
            },
            {
              name: "sevenasa-12",
              value: 6
            },
            {
              name: "eight-44assa",
              value: 5
            }
          ]
        },
        {
          group: "E",
          detail: [
            {
              name: "121212-ff",
              value: 7
            },
            {
              name: "six1212as-32",
              value: 14
            },
            {
              name: "seven1221asa-12",
              value: 12
            },
            {
              name: "eig121ht-44assa",
              value: 10
            }
          ]
        }
      ]
    };
  }

  componentDidMount() {
    window.addEventListener("resize", () => {
      this.resizeChange();
    });

    const { chartData, margin, cellHeight, lineHeight } = this.state;
    const newChartData = [];
    chartData.forEach(item => {
      item.detail.forEach(data => {
        newChartData.push(data.value);
      });
    });

    const num = d3.max(newChartData, d => {
      return d;
    });

    //求出刻度的最大值
    const scale_max = Math.floor(num / 5 + 1) * 5;
    //求出所有被五整除的数字
    const scale_arr = [];
    for (let i = 0; i <= scale_max; i++) {
      if (i % 5 == 0) {
        scale_arr.push(i);
      }
    }
    this.setState(
      {
        scale_arr: scale_arr,
        newChartData: newChartData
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
      const {
        newChartData,
        chartData,
        margin,
        cellHeight,
        lineHeight
      } = this.state;
      if (clientWidth != null && clientHeight != null) {
        this.setState(
          {
            width: clientWidth * 0.9 + margin.left + margin.right,
            height:
              newChartData.length * lineHeight +
              newChartData.length * cellHeight +
              chartData.length * cellHeight +
              (chartData.length - 1) * cellHeight +
              margin.top +
              margin.bottom +
              100
          },
          () => {
            this.creatMetabolicPathway();
          }
        );
      }
    }
  };

  /*
  







  
  
  
  
  
  */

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

  radioChange = (value, name) => {
    this.state[name] = value;
  };

  selectChange = value => {
    this.state.treat = value;
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    const xAxisSet = this.state.xAxisSet;

    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        this.creatMetabolicPathway();
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      if (name === "x_text_rotate") {
        // this.rotateMethods(this.state.params_other, value);
      }
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      themeSet[name] = value;
      // d3.selectAll(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      // d3.selectAll(".x-title-text").text(value);
    } else {
      yAxisSet[name] = value;
      // d3.selectAll(".y-title-text").text(value);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      // let mainTitleText = d3.selectAll(".main-title-text");
      if (type === "font") {
        themeSet["main_title_font"] = value;
        // mainTitleText.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        // mainTitleText.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        // let xTitleText = d3.selectAll(".x-title-text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          // xTitleText.attr("font-family", value);
        } else {
          xAxisSet[".x_title_size"] = value;
          // xTitleText.attr("font-size", value);
        }
      } else {
        // let xaxisContainer = d3.selectAll(".xaxis-container");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          // xaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          // xaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        // let yTitleText = d3.selectAll(".y-title-text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          // yTitleText.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          // yTitleText.attr("font-size", value);
        }
      } else {
        // let yaxisContainer = d3.selectAll(".yaxis-container");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          // yaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          // yaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          // d3.selectAll(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            // d3.selectAll(".x-title-text").attr("fill", `#${hex}`);
          } else {
            // d3.selectAll(".xaxis-container")
            //   .selectAll("text")
            //   .attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            // d3.selectAll(".y-title-text").attr("fill", `#${hex}`);
          } else {
            // d3.selectAll(".yaxis-container")
            //   .selectAll("text")
            //   .attr("fill", `#${hex}`);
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

  // submitClick = () => {
  //   let param = {
  //     project_id: this.state.project_id,
  //     plot_type: this.state.plot_type,
  //     treat: this.state.treat,
  //     database: this.state.database
  //   };
  //   this.dataFromRequest(param);
  // };

  creatMetabolicPathway = () => {
    const {
      width,
      height,
      margin,
      scale_arr,
      chartData,
      newChartData,
      cellHeight,
      lineHeight,
      scale,
      chartSet
    } = this.state;

    const rect_height =
      newChartData.length * lineHeight +
      newChartData.length * cellHeight +
      chartData.length * cellHeight +
      (chartData.length - 1) * cellHeight;

    const color = valueArr[chartSet.color_name];

    d3.selectAll(".charts")
      .select("svg")
      .remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "heatmap_chart")
      .attr("width", width)
      .attr("height", height);

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", scale_arr.length * 150 + 20)
      .attr("height", rect_height)
      .attr("fill", "#dddddd");

    //纵向的白色线条
    const line_arr = [];
    scale_arr.forEach((item, index) => {
      let obj = {};
      obj["x1"] = 30 + index * 150;
      obj["y1"] = 0;
      obj["x2"] = 30 + index * 150;
      obj["y2"] = rect_height;
      line_arr.push(obj);
    });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .attr("class", "line-conatiner")
      .selectAll(".lines-path")
      .data(line_arr)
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
      .style("stroke", "#ffffff")
      .style("stroke-width", "2px");

    svg
      .append("g")
      .attr("class", "xaxis-conatiner")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top + rect_height + 5})`
      )
      .selectAll("xaxis-text")
      .data(scale_arr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", (d, i) => {
        return 30 + i * 150;
      })
      .attr("y", 0 + 15)
      .attr("text-anchor", "middle")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "15px");

    svg
      .append("g")
      .attr("class", "xaxis-scale-container")
      .attr(
        "transform",
        `translate(${margin.left},${margin.top + rect_height})`
      )
      .selectAll("xaxis-scale")
      .data(scale_arr)
      .enter()
      .append("line")
      .attr("x1", (d, i) => {
        return 30 + i * 150;
      })
      .attr("y1", 0)
      .attr("x2", (d, i) => {
        return 30 + i * 150;
      })
      .attr("y2", scale)
      .style("stroke", "#000000")
      .style("stroke-width", "2px");

    let sum_length = 0;
    chartData.forEach((item, index) => {
      item["detailLength"] = item.detail.length;
      sum_length += item.detail.length;
      item["prevLength"] = sum_length - item.detail.length;
    });

    let leftLineArr = [],
      rightRectArr = [];
    chartData.forEach((item, index) => {
      let obj = {},
        rightRectObj = {};
      item["prevSum"] =
        item.prevLength * (cellHeight + lineHeight) + index * cellHeight * 2;
      obj["x"] = 0;
      if (index > 0) {
        obj["y"] =
          item.prevLength * (cellHeight + lineHeight) +
          (2 * index - 1) * cellHeight;
      } else {
        obj["y"] = 0;
      }

      rightRectObj["rectOriginX"] = scale_arr.length * 150 - 100;
      rightRectObj["rectOriginY"] =
        item.prevLength * (cellHeight + lineHeight) + index * cellHeight * 2;
      rightRectObj["rectWidth"] = 200;
      rightRectObj["rectHeight"] =
        item.detail.length * (cellHeight + lineHeight) + cellHeight;
      rightRectObj["text"] = item.group;

      leftLineArr.push(obj);
      rightRectArr.push(rightRectObj);
    });

    leftLineArr.shift();

    svg
      .append("g")
      .attr("class", "left-rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".left-rect")
      .data(leftLineArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", cellHeight + "px")
      .attr("width", scale_arr.length * 150 + 20 + "px")
      .attr("fill", "#ffffff");

    let leftLineArrOther = [],
      leftScaleArr = [];

    chartData.forEach((item, index) => {
      item.detail.forEach((data, i) => {
        let obj = {},
          objScale = {};
        obj["x"] = 0;
        obj["y"] =
          item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight;
        obj["value"] = data.value;
        obj["rectOriginX"] = 30;
        obj["rectOriginY"] =
          item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight - 3;
        obj["rectHeight"] = 8;
        obj["rectWidth"] = 30 * data.value;
        obj["colorIndex"] = index;
        obj["name"] = data.name;

        objScale["x"] = -scale;
        objScale["y"] =
          item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight;
        objScale["text"] = data.name;
        leftLineArrOther.push(obj);
        leftScaleArr.push(objScale);
      });
    });

    svg
      .append("g")
      .attr("class", "left-line-rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".left-line-rect")
      .data(leftLineArrOther)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", lineHeight + "px")
      .attr("width", scale_arr.length * 150 + 20 + "px")
      .attr("fill", "#ffffff");

    svg
      .append("g")
      .attr("class", "left-scale-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".left-scale")
      .data(leftScaleArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", lineHeight + "px")
      .attr("width", `${scale}px`)
      .attr("fill", "#000000");

    svg
      .append("g")
      .attr("class", "left-scale-text-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".left-scale-text")
      .data(leftScaleArr)
      .enter()
      .append("text")
      .text(d => {
        return d.text;
      })
      .attr("x", d => {
        return d.x - 6;
      })
      .attr("y", d => {
        return d.y + 5;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "15px");

    svg
      .append("g")
      .attr("class", "rect-value-bar-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll("rect-value-bar")
      .data(leftLineArrOther)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.rectOriginX;
      })
      .attr("y", d => {
        return d.rectOriginY;
      })
      .attr("width", 0)
      .attr("height", d => {
        return d.rectHeight;
      })
      .attr("fill", d => {
        return color[d.colorIndex];
      })
      .style("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style("left", margin.left + e.rectOriginX + e.rectWidth + 10 + "px")
          .style("top", margin.top + e.rectOriginY + "px");
        d3.select(".data-tips1").text(e.name);
        d3.select(".value-tips1").text(e.value);
      })
      .on("mouseout", function() {
        d3.select(".tips-content1").style("display", "none");
      })
      .transition()
      .duration(1000)
      .attr("width", d => {
        return d.rectWidth;
      });

    svg
      .append("g")
      .attr("class", "right-rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".right-rect")
      .data(rightRectArr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.rectOriginX;
      })
      .attr("y", d => {
        return d.rectOriginY;
      })
      .attr("height", d => {
        return d.rectHeight + "px";
      })
      .attr("width", d => {
        return d.rectWidth + "px";
      })
      .attr("fill", "#cccccc");

    svg
      .append("g")
      .attr("class", "right-text-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".right-text")
      .data(rightRectArr)
      .enter()
      .append("text")
      .text(d => {
        return d.text;
      })
      .attr("x", d => {
        return d.rectOriginX + d.rectWidth / 2;
      })
      .attr("y", d => {
        return d.rectOriginY + d.rectHeight / 2 + 5;
      })
      .attr("text-anchor", "middle")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "15px");
  };

  render() {
    const {
      columns,
      plainOptions,
      dataSource,
      downloadOptions,

      reSet,
      loading,
      chartSet,
      themeSet,
      yAxisSet,
      xAxisSet,

      plot_type
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="代谢通路统计" />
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
                    height: "600px",
                    overflow: "auto",
                    marginTop: "10px"
                  }}
                >
                  <div className="charts">
                    <div className="tips-content1">
                      <div>
                        <span>name</span>
                        <span className="data-tips1"></span>
                      </div>
                      <div>
                        <span>value</span>
                        <span className="value-tips1"></span>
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
                <div className="project-overview left-process-overview">
                  {/* <TableTitleComponent
                    title="结果统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  /> */}
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={metabolicPathway_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    {/* <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName=" 分析数据"
                      selectChange={this.selectChange}
                    /> */}

                    {/* <RadioAnalysisComponent
                      labelName="数据库"
                      radioValue={database}
                      radioList={[
                        { value: "KEGG", name: "KEGG" },
                        {
                          value: "MetaCyc",
                          name: "MetaCyc"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "database")}
                    /> */}

                    <div className="element-detail">
                      <span
                        className="form-content-label radio-label"
                        style={{ top: "-20px" }}
                      >
                        显示类型
                      </span>
                      <Radio.Group
                        defaultValue={plot_type}
                        onChange={e =>
                          this.radioChange(e.target.value, "plot_type")
                        }
                        className="radio-container"
                      >
                        <Radio value={"occur"}>数量统计图</Radio>
                        <Radio value={"abund"}>丰度统计图</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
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
                          isRotate={true}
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
                          selectChartChange={value =>
                            this.selectChartChange(
                              value,
                              "xAxisSet",
                              "x_text_rotate"
                            )
                          }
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
                          rotateValue={yAxisSet.y_text_rotate}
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

export default MetabolicPathway;
