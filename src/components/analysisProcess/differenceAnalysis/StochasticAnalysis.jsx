import React, { Component } from "react";
import * as d3 from "d3";
import { Tabs, Icon, Collapse, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  SelectAnalysisComponent,
  InputAddonAnalysisComponent,
  RadioAnalysisComponent,
  SelectIconComponent,
  CheckboxComponent
} from "../../common/analysisCommon/FormComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import store from "../../../redux/config/Store";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import $ from "jquery";
import { stochasticAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

import { dataSource, importanceData } from "./dataSource";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const coloArr = [
  {
    name: "方案一",
    value: "first_color",
    icon: "icon-colour"
  },
  {
    name: "方案二",
    value: "second_color",
    icon: "icon-colour"
  },
  {
    name: "方案三",
    value: "third_color",
    icon: "icon-colour"
  }
];

const valueArr = {
  first_color: ["#E76552", "#59DAA7", "#F6BD15"],
  second_color: ["#E76552", "#59DAA7", "#F6BD15"],
  third_color: ["#E76552", "#59DAA7", "#F6BD15"]
};

class StochasticAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      classificationLevel: "ASV_OTU",
      downloadOptions: [],
      classificationLevelOptions: [
        {
          name: "ASV_OTU",
          value: "ASV_OTU"
        },
        {
          name: "phylum",
          value: "phylum"
        },
        {
          name: "class",
          value: "class"
        },
        {
          name: "order",
          value: "order"
        },
        {
          name: "family",
          value: "family"
        },
        {
          name: "genus",
          value: "genus"
        }
      ],
      plainOptions: [],
      columns: [],
      columns_backend: [],
      dataSource: [],
      originalData: [],
      searchValue: "",
      reSet: "",
      loading: false,
      treat: "",
      treat_list: [],
      TopN: "",
      group: "F",
      scale: "row",
      scaleOptions: [
        {
          name: "无",
          value: "none"
        },
        {
          name: "log10",
          value: "log10"
        },
        {
          name: "row",
          value: "row"
        },
        {
          name: "col",
          value: "col"
        }
      ],
      chartSet: {
        color_name: "first_color",
        add_grid: true
      },
      themeSet: {
        main_title: "",
        main_title_font: "sans",
        main_title_size: "14",
        main_title_color: "#000000"
      },

      /*
        
      
      */

      width: 0,
      height: 0,
      margin: {
        top: 50,
        left: 50,
        bottom: 50,
        right: 0
      },
      rect_W: 0,
      gridSize_H: 0,
      gridSize_W: 0,
      xLines: [
        "1a",
        "2a",
        "3a",
        "4a",
        "5a",
        "6a",
        "7a",
        "8a",
        "9a",
        "10a",
        "11a",
        "12a"
      ],
      yLines: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
      analysisVisible: false
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    const project_id = param_data ? param_data.project_id : "";
    const treat_list = param_data ? param_data.treat_list : [];
    this.state.project_id = project_id;
    this.setState({
      treat_list: treat_list,
      treat: treat_list[0] ? treat_list[0] : ""
    });

    let param = {
      project_id: project_id,
      class_level: this.state.classificationLevel,
      treat: treat_list[0] ? treat_list[0] : ""
    };

    this.dataFromRequest(param);

    /*
    
    
    
    */

    window.addEventListener("resize", this.resizeChange);
    const resize_node = document.getElementById("left-process-content");
    const { clientWidth } = resize_node;
    const { margin, yLines, xLines } = this.state;
    this.setState(
      {
        width: Number.parseInt(
          clientWidth * 0.05 * xLines.length + margin.left + margin.right + 190
        ),
        height: Number.parseInt(
          clientWidth * 0.04 * yLines.length + margin.top + margin.bottom + 50
        ),
        gridSize_W: Number.parseInt(clientWidth * 0.05),
        gridSize_H: Number.parseInt(clientWidth * 0.04),
        rect_W: Number.parseInt(clientWidth * 0.15)
      },
      () => {
        this.createHeatMap();
      }
    );
  }

  resizeChange = () => {
    const resize_node = document.getElementById("left-process-content");
    const { clientWidth, clientHeight } = resize_node;
    const { margin, yLines, xLines } = this.state;
    if (clientWidth != null && clientHeight != null) {
      this.setState(
        {
          width: Number.parseInt(
            clientWidth * 0.05 * xLines.length +
              margin.left +
              margin.right +
              190
          ),
          height: Number.parseInt(
            clientWidth * 0.04 * yLines.length + margin.top + margin.bottom + 50
          ),
          gridSize_W: Number.parseInt(clientWidth * 0.05),
          gridSize_H: Number.parseInt(clientWidth * 0.04),
          rect_W: Number.parseInt(clientWidth * 0.15)
        },
        () => {
          this.createHeatMap();
        }
      );
    }
  };

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.stochasticAnalysisApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            downloadOptions: res.data.table.down_table,
            reSet: true,
            loading: false
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
        this.setState({
          loading: false
        });
      }
    });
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

  selectChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  inputAnalysisChange = value => {
    this.setState({
      TopN: value
    });
  };

  radioChange = value => {
    this.setState({
      group: value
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

  submitClick = () => {
    let param = {
      project_id: this.state.project_id,
      class_level: this.state.classificationLevel,
      treat: this.state.treat
    };
    this.dataFromRequest(param);
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    if (obj_name === "chartSet") {
      chartSet[name] = value;
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["add_grid"] = value;
    this.setState({
      chartSet: chartSet
    });
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      themeSet[name] = value;
    }
  };

  selecteOtherChange = (value, type, obj_name) => {
    const themeSet = this.state.themeSet;
    if (obj_name === "themeSet") {
      type === "font"
        ? (themeSet["main_title_font"] = value)
        : (themeSet["main_title_size"] = value);
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const themeSet = this.state.themeSet;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
        }
        this.setState({
          themeSet: themeSet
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
  };

  componentWillUnmount() {
    removeColPickMethod();
  }

  updateChart = () => {
    this.createHeatMap();
  };

  /*
  
  
  
  
  
  
  */

  createHeatMap = () => {
    const {
      yLines,
      xLines,
      width,
      height,
      margin,
      gridSize_W,
      gridSize_H,
      chartSet,
      themeSet
    } = this.state;

    const colors = valueArr[chartSet.color_name];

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
      .attr("class", "yLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".yLabels")
      .data(yLines)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(-10,${i * gridSize_H + gridSize_H / 2 + 5})`;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    svg
      .append("g")
      .attr("class", "xLabels-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".xLabels")
      .data(xLines)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("transform", (d, i) => {
        return `translate(${i * gridSize_W + gridSize_W / 2},${yLines.length *
          gridSize_H +
          10})rotate(-90)`;
      })
      .attr("text-anchor", "end")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    const bar_container = svg
      .append("g")
      .attr("class", "bar-container")
      .attr(
        "transform",
        `translate(${xLines.length * gridSize_W + margin.left},${margin.top})`
      );

    //右侧矩形的绘制
    //计算矩形的四个点
    const rect_W = this.state.rect_W;
    const rect_first = {
      x: 10,
      y: -3
    };
    const rect_second = {
      x: 10 + rect_W,
      y: -3
    };

    const rect_third = {
      x: 10 + rect_W,
      y: yLines.length * gridSize_H + 3
    };

    const rect_fourth = {
      x: 10,
      y: yLines.length * gridSize_H + 3
    };

    bar_container
      .append("path")
      .attr(
        "d",
        `M${rect_first.x},${rect_first.y}L${rect_second.x},${rect_second.y}L${rect_third.x},${rect_third.y}L${rect_fourth.x},${rect_fourth.y}L${rect_first.x},${rect_first.y}`
      )
      .style("stroke", "black")
      .style("fill", "none")
      .style("stroke-width", "2px");

    bar_container
      .append("g")
      .attr(
        "transform",
        `translate(${rect_W / 2 + 10},${yLines.length * gridSize_H + 50})`
      )
      .append("text")
      .attr("text-anchor", "middle")
      .attr("font-size", "18px")
      .text("Importance");

    //计算刻度标尺 最大值为0.1 最小值为0  0到0.1 的长度为300 ，所以当长度一般的时候此时的值为0.05
    const linerScale = d3
      .scaleLinear()
      .domain([0, 0.1])
      .range([0, rect_W]);

    // 所以坐标轴上的点
    const spot_arr = [0, 0.05, 0.1];

    bar_container
      .append("g")
      .selectAll(".spot_arr")
      .data(spot_arr)
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("transform", d => {
        return `translate(${linerScale(d) + 10},${yLines.length * gridSize_H +
          20})`;
      })
      .attr("text-anchor", "middle")
      .attr("fill", "#000000")
      .attr("font-family", "Arial")
      .attr("font-size", "12px");

    //计算矩形框中的各条形图的位置
    let spot_obj_arr = [];

    for (let i = 0; i < importanceData.length; i++) {
      let spot_obj = {
        x: 10,
        y: i * gridSize_H + (gridSize_H * (1 / 5)) / 2,
        w: linerScale(Number.parseFloat(importanceData[i].value)),
        h: gridSize_H * (4 / 5),
        value: importanceData[i].value,
        name: importanceData[i].name
      };
      spot_obj_arr.push(spot_obj);
    }

    bar_container
      .append("g")
      .attr("class", "bars-lines")
      .selectAll(".bars-lines")
      .data(spot_obj_arr)
      .enter()
      .append("rect")
      .attr("x", d => {
        return d.x;
      })
      .attr("y", d => {
        return d.y;
      })
      .attr("height", d => {
        return d.h;
      })
      .style("stroke", "black")
      .style("fill", "#ddd")
      .style("stroke-width", "1.5px")
      .style("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            xLines.length * gridSize_W + margin.left + 15 + e.w + "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.name) + 1) * gridSize_H +
              margin.top -
              e.h / 2 +
              "px"
          );
        d3.select(".data-tips1").text(e.name);
        d3.select(".value-tips1").text(e.value);
      })
      .on("mouseout", function() {
        d3.select(".tips-content1").style("display", "none");
      })
      .attr("width", 0)
      .transition()
      .duration(1500)
      .attr("width", d => {
        return d.w;
      });

    //数据的三个重要的值
    const data_tip = [
      d3.min(dataSource, d => {
        return d.value;
      }),
      (d3.min(dataSource, d => {
        return d.value;
      }) +
        d3.max(dataSource, d => {
          return d.value;
        })) /
        2,
      d3.max(dataSource, d => {
        return d.value;
      })
    ];

    const data_tip_backup = [];
    data_tip.map(item => {
      data_tip_backup.push(Math.floor(item));
    });

    const colorScale = d3
      .scaleLinear()
      .domain(data_tip_backup)
      .range(colors);

    dataSource.sort((a, b) => {
      return a.value - b.value;
    });

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left},${margin.top})`)
      .selectAll(".rect")
      .data(dataSource)
      .enter()
      .append("rect")
      .attr("class", d => {
        return `xLines${Number.parseInt(
          xLines.indexOf(d.hour) * gridSize_W
        )} yLines${Number.parseInt(yLines.indexOf(d.day) * gridSize_H)}`;
      })
      .attr("x", d => {
        return Number.parseInt(xLines.indexOf(d.hour) * gridSize_W);
      })
      .attr("y", d => {
        return Number.parseInt(yLines.indexOf(d.day) * gridSize_H);
      })
      .attr("id", d => {
        return d.value;
      })
      .attr("width", gridSize_W)
      .attr("height", gridSize_H)
      .style("cursor", "pointer")
      .on("mouseover", function(e) {
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "0.4");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "0.4");
        d3.select(".tips-content")
          .style("display", "block")
          .style(
            "left",
            (xLines.indexOf(e.hour) + 1) * gridSize_W + margin.left + "px"
          )
          .style(
            "top",
            (yLines.indexOf(e.day) + 1) * gridSize_H + margin.top + "px"
          );
        d3.select(".data-tips").text(e.day);
        d3.select(".hour-tips").text(e.hour);
        d3.select(".value-tips").text(e.value);
      })
      .on("mouseout", function() {
        d3.select(".tips-content").style("display", "none");
        d3.selectAll(
          `.xLines${Number.parseInt(d3.select(this).attr("x"))}`
        ).style("opacity", "1");
        d3.selectAll(
          `.yLines${Number.parseInt(d3.select(this).attr("y"))}`
        ).style("opacity", "1");
      })
      .style("fill", d => {
        return colorScale(d.value);
      })
      .style("stroke", "#fefefe")
      .style("stroke-width", chartSet.add_grid ? "0.7px" : "0px")
      .style("opacity", 0.2)
      .transition()
      .duration(1500)
      .style("opacity", 1);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("transform", `translate(${width / 2} 25)`)
      .attr("text-anchor", "middle")
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size + "px")
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    //下面是图例

    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${margin.left + gridSize_W * xLines.length + 25 + rect_W},${
          margin.top
        })`
      );

    const defs = legend_container.append("defs");

    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "linearColor")
      .attr("x1", "0%")
      .attr("y1", "0%")
      .attr("x2", "0%")
      .attr("y2", "100%");

    linearGradient
      .append("stop")
      .attr("offset", "0%")
      .style("stop-color", colors[0]);

    linearGradient
      .append("stop")
      .attr("offset", "50%")
      .style("stop-color", colors[1]);

    linearGradient
      .append("stop")
      .attr("offset", "100%")
      .style("stop-color", colors[2]);

    legend_container
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", 10)
      .attr("height", 100)
      .style("fill", "url(#" + linearGradient.attr("id") + ")");

    legend_container
      .append("g")
      .selectAll(".ledend_text")
      .data(data_tip_backup, d => {
        return d;
      })
      .enter()
      .append("text")
      .text(d => {
        return d;
      })
      .attr("x", 15)
      .attr("y", (d, i) => {
        if (i === 0) {
          return 10;
        } else if (i === 1) {
          return 55;
        } else {
          return 100;
        }
      })
      .attr("text-anchor", "start")
      .attr("fill", "#000000")
      .attr("font-size", "12px")
      .attr("font-family", "Arial");
  };

  // 显示隐藏修改样品名称
  showRenameAlert = () => {
    this.setState(state => ({
      analysisVisible: state.analysisVisible ? false : true
    }));
  };

  render() {
    const {
      classificationLevelOptions,
      classificationLevel,
      columns,
      plainOptions,
      dataSource,
      downloadOptions,
      reSet,
      loading,
      treat,
      treat_list,
      TopN,
      scaleOptions,
      scale,
      group,
      chartSet,
      themeSet
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="随机森林分析"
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
                <div>
                  <AnalysisRecordComponent
                    {...{
                      visible: this.state.analysisVisible,
                      showRenameAlert: this.showRenameAlert
                    }}
                  />
                </div>
                <div
                  className="project-overview"
                  style={{ height: "600px", overflow: "auto" }}
                >
                  <div className="charts">
                    <div className="tips-content">
                      <div>
                        <span>Y</span>
                        <span className="data-tips"></span>
                      </div>
                      <div>
                        <span>X</span>
                        <span className="hour-tips"></span>
                      </div>
                      <div>
                        <span>value</span>
                        <span className="value-tips"></span>
                      </div>
                    </div>
                    <div className="tips-content1">
                      <div>
                        <span>data</span>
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
                  <TableTitleComponent
                    title="随机森林分析特征重要性表"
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
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={stochasticAnalysis_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={treat}
                      selectOptionsArr={treat_list}
                      labelName="分组方式"
                      selectChange={value => this.selectChange(value, "treat")}
                      isValue={true}
                    />

                    <SelectAnalysisComponent
                      value={classificationLevel}
                      selectOptionsArr={classificationLevelOptions}
                      labelName="分类水平"
                      selectChange={value =>
                        this.selectChange(value, "classificationLevel")
                      }
                      isValue={true}
                    />

                    <InputAddonAnalysisComponent
                      inputValue={TopN}
                      inputAnalysisChange={this.inputAnalysisChange}
                      labelName="柱状图数目"
                    />

                    <SelectAnalysisComponent
                      value={scale}
                      selectOptionsArr={scaleOptions}
                      labelName="标准化处理"
                      selectChange={value => this.selectChange(value, "scale")}
                      isValue={true}
                    />

                    <RadioAnalysisComponent
                      labelName="数据库"
                      radioValue={group}
                      radioList={[
                        { value: "F", name: "无" },
                        {
                          value: "T",
                          name: "按组内样本求均值"
                        }
                      ]}
                      radioChange={this.radioChange}
                      isValue={true}
                    />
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
                      header="图表设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectIconComponent
                            selectOptionsArr={coloArr}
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

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加网络线"
                            checked={chartSet.add_grid}
                            checkboxChartChange={this.checkboxChartChange}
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
                  </Collapse>
                </div>
                <div className="update-chart-container">
                  <div className="button-element" onClick={this.updateChart}>
                    更新绘图
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default StochasticAnalysis;
