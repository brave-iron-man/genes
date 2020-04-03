import React, { Component } from "react";
import { Tabs, Icon, Collapse, Radio, message, Button } from "antd";
import * as d3 from "d3";
import $ from "jquery";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import AnalysisSetComponent from "../../common/AnalysisSetComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont } from "../../common/IconFontComponent";
import { SelectAnalysisComponent } from "../../common/analysisCommon/FormComponent";
import { customPanelStyle } from "../../../utils/utils";
import store from "../../../redux/config/Store";
import { veenComponent_data } from "../../../utils/collapseData";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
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
const long_chapter = "5_comparison/5.1_venn";
const chapter = "venn";
class FlowerComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableTitle: "样本(组)ASV/OTU统计表",
      plainOptions: [],
      columns: [],
      dataSource: [],
      reSet: false,

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: []
    };

    this.project_id =
      store.getState().paramData.param_data &&
      store.getState().paramData.param_data.project_id;
  }

  componentDidMount() {
    this.container = document.getElementById("flower-container");
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        this.drawFlower();
      }
    );
    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
  }

  resizeFn = () => {
    this.setState({
      update: true,
      width: this.container.clientWidth,
      height: this.container.clientHeight
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update) {
        this.flowerUpdate();
      }
      this.setState({
        update: false
      });
    }, 1000);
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

  drawFlower = () => {
    let { width, height } = this.state;
    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%");
    this.colors = [
      "rgb(241, 43, 11)",
      "rgb(237, 42, 20)",
      "rgb(217, 34, 67)",
      "rgb(198, 27, 114)",
      "rgb(178, 20, 161)",
      "rgb(166, 15, 189)",
      "rgb(0, 128, 0)",
      "rgb(38, 147, 0)",
      "rgb(102, 179, 0)",
      "rgb(153, 204, 0)",
      "rgb(204, 230, 0)",
      "rgb(242, 249, 0)",
      "rgb(255, 192, 203)",
      "rgb(230, 173, 208)",
      "rgb(191, 144, 216)",
      "rgb(128, 96, 229)",
      "rgb(64, 48, 242)",
      "rgb(13, 10, 252)",
      "rgb(0, 255, 220)",
      "rgb(0, 217, 225)"
    ];
    this.groupArr = [
      "NB",
      "NEWBALAN",
      "GROUP",
      "SOURCE",
      "BOOK",
      "SOUNDDDD",
      "LEARN",
      "s100",
      "S500",
      "S50",
      "AAAA",
      "BBBB",
      "AAABBB",
      "CCC",
      "DDDDDDDD",
      "WORLDHel",
      "HELLO",
      "NAME",
      "COMPUTE",
      "DEST"
    ];
    this.sampleArr = [
      70,
      10,
      50,
      100,
      800,
      300,
      505,
      20,
      5,
      9,
      15,
      30,
      60,
      20,
      1,
      2,
      3,
      8,
      40,
      90
    ];
    this.data = d3.range(20);
    svg
      .append("g")
      .attr("class", "t-title-flower")
      .append("text")
      .attr("text-anchor", "middle");

    let g = svg
      .append("g")
      .attr("class", "g-flower")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`);

    this.flowerUpdate();

    g.append("g")
      .attr("class", "circle")
      .append("circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", parseInt(width / 38.4))
      .attr("fill", this.colors[0])
      .attr("fill-opacity", 0.5)
      .attr("stroke", this.colors[0])
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text("111")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", 12)
      .attr("fill", "#fff")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);

    this.mouseFn();
  };

  flowerUpdate = () => {
    let _this = this;
    let { width, height } = this.state;
    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".t-title-flower text")
      .text("dd")
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", 20)
      .attr("fill", "red")
      .attr("font-family", "宋体");

    d3.select(".circle circle").attr("r", parseInt(width / 38.4));
    let update = d3
      .select(".g-flower")
      .selectAll(".g-subflower")
      .data(this.data)
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / this.data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    let enter = update.enter();
    let exit = update.exit();

    update
      .selectAll(".g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", 15)
      .attr("fill", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.colors[index];
      })
      .attr("fill-opacity", 0.3)
      .attr("stroke", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.colors[index];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.sampleArr[index];
      })
      .attr("font-size", 12)
      .attr("text-anchor", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("dy", 2);

    update
      .selectAll(".g-textgroup-subflower")
      .text(function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return _this.groupArr[index];
      })
      .attr("font-size", 12)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("text-anchor", function(d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / _this.data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    let entered = enter
      .append("g")
      .attr("class", "g-subflower")
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / this.data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    entered
      .append("ellipse")
      .attr("class", "g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      .attr("ry", 15)
      .attr("fill", (d, i) => {
        return this.colors[i];
      })
      .attr("fill-opacity", 0.3)
      .attr("stroke", (d, i) => {
        return this.colors[i];
      })
      .attr("stroke-opacity", 0.4);

    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return this.sampleArr[i];
      })
      .attr("font-size", 12)
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("dy", 2);
    entered
      .append("text")
      .attr("class", "g-textgroup-subflower")
      .text((d, i) => {
        return this.groupArr[i];
      })
      .attr("font-size", 12)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / this.data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    exit.remove();
    d3.select(".circle circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", parseInt(width / 38.4))
      .attr("fill", this.colors[0])
      .attr("fill-opacity", 0.5)
      .attr("stroke", this.colors[0])
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text("111")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", 12)
      .attr("fill", "#fff")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 3);
    this.mouseFn();
  };

  mouseFn = () => {
    d3.selectAll(".g-ellipse-subflower, .g-textsample-subflower")
      .on("mouseover", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
        d3.select(this.parentNode).attr("opacity", 1);
      })
      .on("mouseout", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
    d3.select(".circle")
      .on("mouseover", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 0.5);
      })
      .on("mouseout", function(d, i) {
        d3.selectAll(".g-subflower").attr("opacity", 1);
      });
  };
  submitClick = () => {};
  // 保留分析设置参数
  saveAnalysisSet = params => {
    if (!params) return;
    let { arr, ...other } = params;
    this.setState({
      ...other,
      resultArr: arr
    });
  };
  // 分析记录
  recordSelect = value => {
    // console.log(value);
    let params = {
      project_id: this.project_id
    };
    if (value !== "origin") {
      params.record = value;
    }
    this.setState({
      activeKey: "2",
      recordValue: value
    });
    this.pcoaPlot(params, "exist");
  };

  // 绘图导出或打印文件
  exportFile = type => {
    const { width, height } = this.state;
    const svg = document.querySelector("#svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "距离矩阵与PCoA分析",
      type: type,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };
  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };
  render() {
    const {
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      reSet,
      activeKey,
      newPlan,
      recordValue,
      resultArr
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种差异与标志物种分析"
          secondTitle="ASV/OTU花瓣图"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab">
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
                  className="project-overview"
                  style={{
                    minHeight: "480px",
                    overflow: "auto",
                    display: "inline-table",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <div style={{ marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        long_chapter: long_chapter,
                        chapter: chapter,
                        newPlan: newPlan,
                        recordValue: recordValue,
                        project_id: this.project_id,
                        recordSelect: this.recordSelect,
                        exportFile: this.exportFile,
                        exportArr: exportArr
                      }}
                    />
                  </div>
                  <div
                    id="flower-container"
                    style={{
                      width: "100%",
                      height: "calc(100% - 52px)"
                    }}
                  ></div>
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
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                    fileName={tableTitle}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs
              activeKey={activeKey}
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={veenComponent_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <AnalysisSetComponent
                      {...{
                        newPlan: newPlan,
                        chapter: chapter,
                        createPlan: this.createPlan,
                        long_chapter: long_chapter,
                        project_id: this.project_id,
                        recordValue: recordValue,
                        saveAnalysisSet: this.saveAnalysisSet
                      }}
                    />
                  </div>
                  <div className="button-container">
                    <Button
                      className={`${
                        resultArr.length ? "button-container-custom" : ""
                      }`}
                      onClick={this.submitClick}
                    >
                      运行
                    </Button>
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="4"
                      style={customPanelStyle}
                    ></Panel>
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
export default FlowerComponent;
