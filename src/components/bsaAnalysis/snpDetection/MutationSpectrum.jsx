import React, { Component } from "react";
import { Tabs, Icon, Collapse, message } from "antd";
import * as d3 from "d3";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { mutationSpectrum_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import BsaHeaderComponent from "../../common/analysisCommon/BsaHeaderComponent";
import {
  removeColPickMethod,
  getCategoryMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  IconFoldComponent,
  coloArr,
  valueArr,
  SelectIconColumnComponent
} from "../../common/analysisCommon/FormComponent";
import { SliderChartInputComponent } from "../../common/bsaComponent/BsaAnalysisComponent";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import { longChapter } from "../../common/bsaComponent/BsaAnalysisComponent";
import BsaRecordComponent from "../../common/bsaComponent/BsaRecordComponent";
import store from "../../../redux/config/Store";
import { handleFetchPostJson } from "../../../request/request";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import api from "../../../fetch/bsaAnalysisApi";
import $ from "jquery";
import { attr } from "highcharts";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class MutationSpectrum extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSpin: false,
      activeKey: "1",
      project_id:
        store.getState().bsaAnalysis.bsaAnalysis_data &&
        store.getState().bsaAnalysis.bsaAnalysis_data.project_id,
      chartSet: {
        color_name: "first_color",
        rect_width: 450
      },
      themeSet: {
        main_title: "SNP突变频谱分布图",
        main_title_font: "SimSun",
        main_title_size: 16,
        main_title_color: "#000000"
      },
      xAxisSet: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: 12,
        x_title_color: "#000000",
        x_text_size: 12,
        x_text_font: "Arial",
        x_text_color: "#000000",
        x_text_rotate: "90"
      },
      yAxisSet: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: 12,
        y_title_color: "#000000",
        y_text_size: 12,
        y_text_font: "Arial",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: 12,
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: 12,
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      totalHeight: 0,
      margin: {
        top: 50,
        right: 150,
        bottom: 100,
        left: 120
      },
      isFold: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    this.getPlotData();
  }

  getPlotData = () => {
    handleFetchPostJson(api.mutation_type, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        let plot_data = res.data.res.plot_data;
        let series_name = [];
        plot_data.forEach(item => {
          item.series.forEach(data => {
            series_name.push(data.name);
          });
        });
        this.setState(
          {
            plot_data: plot_data,
            series_name: [...new Set(series_name)]
          },
          () => {
            this.resizeChange();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content-trend");
    const { category_color, chartSet, old_obj, series_name } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        if (category_color.length == 0 || name == "color_name") {
          let color_arr = valueArr[chartSet.color_name];
          const category_color_Arr = getCategoryMethod(
            series_name,
            color_arr,
            false
          );
          const old_data = getOldMethod(
            category_color_Arr,
            old_obj,
            color_arr,
            chartSet.color_name
          );
          this.setState(
            {
              category_color: category_color_Arr,
              resetColor: true,
              old_obj: old_data
            },
            () => {
              this.setState({
                resetColor: false
              });
            }
          );
        }
        this.setState(
          {
            width: clientWidth * 0.9
          },
          () => {
            this.drawChart();
          }
        );
      }
    }
  };

  foldCallBack = value => {
    this.setState({
      isFold: value
    });
    this.resizeChange();
  };

  drawChart = () => {
    let {
      height,
      width,
      margin,
      plot_data,
      category_color,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet
    } = this.state;
    let colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    const totalArr = [];
    const legendArr_other = [];
    const all_categories = [];
    const originHeight = 30,
      otherOriginHeight = 50,
      borderHeight = 20,
      rightRectWidth = 30,
      legendSize = 15;
    width = chartSet.rect_width + margin.left + margin.right;
    plot_data.forEach(item => {
      item.series.forEach(data => {
        legendArr_other.push(data.name);
      });
    });
    let legendArr = [...new Set(legendArr_other)];
    plot_data.forEach(item => {
      item.categories.forEach(data => {
        all_categories.push(data);
      });
      item.data = [];
      item.series.forEach(data => {
        data.data.forEach((d, i) => {
          let obj = {};
          obj.categories = item.categories[i];
          obj.name = data.name;
          obj.value = d;
          item.data.push(obj);
        });
      });
    });

    plot_data.forEach(item => {
      item.data.forEach(data => {
        totalArr.push(data);
      });
    });

    let total_num = [];
    all_categories.forEach(item => {
      let arr = [];
      totalArr.forEach(data => {
        if (item == data.categories) {
          arr.push(data.value);
        }
      });
      total_num.push(arr);
    });

    let and_arr = [];
    total_num.forEach(item => {
      let r = item.reduce((prev, next) => {
        return prev + next;
      });
      and_arr.push(r);
    });

    plot_data.forEach(item => {
      item.data.forEach(data => {
        data.all = and_arr[all_categories.indexOf(data.categories)];
        data.arr = total_num[all_categories.indexOf(data.categories)];
      });
    });

    plot_data.forEach(item => {
      item.data.forEach(data => {
        if (legendArr.indexOf(data.name) > 0) {
          data.x = data.arr
            .slice(0, legendArr.indexOf(data.name))
            .reduce((prev, next) => {
              return prev + next;
            });
        } else {
          data.x = 0;
        }
      });
    });
    plot_data.forEach((item, index) => {
      item.height =
        (item.categories.length * 2 - 1) * originHeight + otherOriginHeight;
      if (index == 0) {
        item.totalHeight =
          margin.top +
          (item.categories.length * 2 - 1) * originHeight +
          otherOriginHeight;
      } else {
        item.totalHeight =
          plot_data[index - 1].totalHeight +
          borderHeight +
          (item.categories.length * 2 - 1) * originHeight +
          otherOriginHeight;
      }
    });

    plot_data.forEach(item => {
      height += item.height;
    });

    const max_value = Math.max(...and_arr);
    //计算svg的高度
    height =
      margin.top +
      height +
      margin.bottom +
      (plot_data.length - 1) * borderHeight;

    this.state.totalHeight = height;

    d3.selectAll(".charts-spectrum").select("svg").remove();
    const svg = d3
      .select(".charts-spectrum")
      .append("svg")
      .attr("id", "svg-spectrum")
      .attr("height", height)
      .attr("width", width);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left} ${
          margin.top / 2
        })`
      )
      .attr("text-anchor", "middle")
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color)
      .attr("font-weight", 600);

    svg
      .append("g")
      .attr("class", "x-title-container")
      .append("text")
      .attr("class", "x-title-text")
      .attr(
        "transform",
        `translate(${(width - margin.left - margin.right) / 2 + margin.left} ${
          height - margin.bottom + 50
        })`
      )
      .attr("text-anchor", "middle")
      .text(xAxisSet.x_title)
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    svg
      .append("g")
      .attr("class", "y-title-container")
      .append("text")
      .attr("class", "y-title-text")
      .attr(
        "transform",
        `translate(${margin.left / 2 - 15}, ${
          (height - margin.top - margin.bottom) / 2 + margin.top
        }) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yAxisSet.y_title)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);

    let draw_obj = {};
    for (let i = 0; i < plot_data.length; i++) {
      let item = plot_data[i];
      draw_obj[`xScale${i}`] = d3
        .scaleBand()
        .domain(item.categories)
        .rangeRound([
          i == 0 ? margin.top : plot_data[i - 1].totalHeight + borderHeight,
          item.totalHeight
        ])
        .padding(0.5);
      draw_obj[`yScale${i}`] = d3
        .scaleLinear()
        .domain([
          0,
          d3.ticks(0, max_value, 8)[d3.ticks(0, max_value, 8).length - 1] +
            d3.tickStep(0, max_value, 8)
        ])
        .rangeRound([margin.left, width - margin.right]);

      draw_obj[`xAxis${i}`] = d3
        .axisLeft(draw_obj[`xScale${i}`])
        .tickSizeOuter(-width + margin.left + margin.right);

      draw_obj[`yAxis${i}`] = d3
        .axisBottom(draw_obj[`yScale${i}`])
        .ticks(8)
        .tickPadding(8)
        .tickSize(i == plot_data.length - 1 ? 6 : 0)
        .tickSizeOuter(-item.height);
      svg
        .append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .attr("class", `xAxis-container${i}`)
        .call(draw_obj[`xAxis${i}`])
        .call(g => {
          g.selectAll("text")
            .attr("class", "yAxis-text")
            .attr("font-weight", "600")
            .attr("fill", yAxisSet.y_text_color)
            .attr("font-size", yAxisSet.y_text_size)
            .attr("font-family", yAxisSet.y_text_font);
        });

      svg
        .append("g")
        .attr("transform", `translate(0,${item.totalHeight})`)
        .attr("class", `yAxis-container${i}`)
        .call(draw_obj[`yAxis${i}`])
        .call(g => {
          if (i != plot_data.length - 1) {
            g.selectAll("text").attr("display", "none");
          }
          g.selectAll("text")
            .attr("class", "xAxis-text")
            .attr("font-weight", "600")
            .attr("fill", xAxisSet.x_text_color)
            .attr("font-size", xAxisSet.x_text_size)
            .attr("font-family", xAxisSet.x_text_font);
        });

      svg
        .append("g")
        .selectAll(`.rect-details${i}`)
        .data(item.data)
        .enter()
        .append("rect")
        .attr("class", `rect-details${i}`)
        .attr("x", margin.left)
        .attr("width", 0)
        .attr("height", draw_obj[`xScale${i}`].bandwidth())
        .attr("y", d => {
          return draw_obj[`xScale${i}`](d.categories);
        })
        .attr("fill", d => {
          return colors[legendArr.indexOf(d.name)];
        })
        .transition()
        .duration(1000)
        .attr("x", d => {
          return draw_obj[`yScale${i}`](d.x) + 1;
        })
        .attr("width", d => {
          return (
            draw_obj[`yScale${i}`](d.value + d.x) - draw_obj[`yScale${i}`](d.x)
          );
        });

      svg
        .append("g")
        .attr("class", `rect-right-container${i}`)
        .append("rect")
        .attr("y", () => {
          return i == 0 ? margin.top : item.totalHeight - item.height;
        })
        .attr("x", () => {
          return width - margin.right + 1;
        })
        .attr("width", rightRectWidth)
        .attr("height", () => {
          return item.height + 1;
        })
        .attr("fill", "#E0ECF3");

      svg
        .append("g")
        .attr("class", `text-right-container${i}`)
        .append("text")
        .attr(
          "transform",
          `translate(${width - margin.right - 4 + rightRectWidth / 2}, ${
            i == 0
              ? margin.top + item.height / 2
              : item.totalHeight - item.height / 2
          }) rotate(90)`
        )
        .text(`${item.group}(${item.precent})`)
        .attr("font-weight", "600")
        .attr("text-anchor", "middle");
    }
    const legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${width - margin.right + rightRectWidth + 40},${
          margin.top + 10
        })`
      );

    legend_container
      .append("g")
      .append("text")
      .attr("transform", `translate(0,-10)`)
      .text(legendSet.legend_title)
      .attr("class", "legend-title")
      .attr("fill", legendSet.legend_title_color)
      .attr("font-size", legendSet.legend_title_size)
      .attr("font-family", legendSet.legend_title_font);

    legend_container
      .append("g")
      .attr("class", "legend-rect-container")
      .selectAll(".rect-legend")
      .data(legendArr)
      .enter()
      .append("rect")
      .attr("width", legendSize)
      .attr("height", legendSize)
      .attr("y", (d, i) => {
        return legendSize * 2 * i;
      })
      .attr("fill", (d, i) => {
        return colors[i];
      });

    legend_container
      .append("g")
      .attr("class", "legend-text-container")
      .selectAll(".legend-text")
      .data(legendArr)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .attr("font-size", legendSet.legend_text_size)
      .attr("font-family", legendSet.legend_text_font)
      .attr("fill", legendSet.legend_text_color)
      .text(d => {
        return d;
      })
      .attr("x", legendSize + 10)
      .attr("y", (d, i) => {
        return legendSize * 2 * i + legendSize / 2 + 5;
      });
  };

  formValueChange = (value, key, param) => {
    this.state[param][key] = value;
    this.forceUpdate();
    this.updateMethod(param);
  };

  selectChartChange = (value, obj_name, name) => {
    this.state[obj_name][name] = value;
    this.resizeChange(name == "color_name" ? "color_name" : "");
    this.forceUpdate();
  };

  updateMethod = param => {
    const { themeSet, xAxisSet, yAxisSet, legendSet } = this.state;
    if (param == "themeSet") {
      d3.selectAll(".main-title-text")
        .text(themeSet.main_title)
        .attr("font-size", themeSet.main_title_size)
        .attr("font-family", themeSet.main_title_font)
        .attr("fill", themeSet.main_title_color);
    } else if (param == "xAxisSet") {
      d3.selectAll(".xAxis-text")
        .attr("fill", xAxisSet.x_text_color)
        .attr("font-size", xAxisSet.x_text_size)
        .attr("font-family", xAxisSet.x_text_font);
      d3.select(".x-title-text")
        .text(xAxisSet.x_title)
        .attr("font-size", xAxisSet.x_title_size)
        .attr("font-family", xAxisSet.x_title_font)
        .attr("fill", xAxisSet.x_title_color);
    } else if (param == "yAxisSet") {
      d3.selectAll(".yAxis-text")
        .attr("fill", yAxisSet.y_text_color)
        .attr("font-size", yAxisSet.y_text_size)
        .attr("font-family", yAxisSet.y_text_font);

      d3.select(".y-title-text")
        .text(yAxisSet.y_title)
        .attr("font-size", yAxisSet.y_title_size)
        .attr("font-family", yAxisSet.y_title_font)
        .attr("fill", yAxisSet.y_title_color);
    } else {
      d3.select(".legend-title")
        .text(legendSet.legend_title)
        .attr("fill", legendSet.legend_title_color)
        .attr("font-size", legendSet.legend_title_size)
        .attr("font-family", legendSet.legend_title_font);
      d3.selectAll(".legend-text")
        .attr("font-size", legendSet.legend_text_size)
        .attr("font-family", legendSet.legend_text_font)
        .attr("fill", legendSet.legend_text_color);
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (...args) => {
        obj[obj_name][name] = `#${args[1]}`;
        this.forceUpdate();
        this.updateMethod(obj_name);
        $(args[3]).colpickHide();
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

  componentWillUnmount() {
    removeColPickMethod();
  }

  getXml = () => {
    const { width, totalHeight } = this.state;
    const svg = document.querySelector("#svg-spectrum");
    if (svg == null) {
      message.info("失败，图未加载出来");
      return;
    }
    return {
      xml: new XMLSerializer().serializeToString(svg),
      width: width,
      height: totalHeight
    };
  };

  exportFile = type => {
    let xml_obj = this.getXml();
    handleFetchPostJson("transformer/svg", {
      source: xml_obj.xml,
      prefix: "SNP突变频谱分析",
      type: type,
      size: [xml_obj.width, xml_obj.height]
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

  storageButton = () => {
    const { project_id } = this.state;
    let xml_obj = this.getXml();
    const params = {
      project_info: {
        project_id: project_id,
        record_id: "origin",
        chapter: longChapter.mutationSpectrum
      },
      analysis_type: "bsa",
      args_info: {
        source: xml_obj.xml,
        prefix: "mutationSpectrum",
        size: [xml_obj.width, xml_obj.height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = value => {
    this.setState({
      modalVisible: value
    });
  };

  handleOk = old_obj => {
    const chartSet = this.state.chartSet;
    chartSet.color_name = old_obj.color_name;
    this.setState(
      {
        chartSet: chartSet,
        modalVisible: false,
        category_color: old_obj.category_color,
        old_obj: old_obj
      },
      () => {
        this.resizeChange();
      }
    );
  };

  monitoringCallback = () => {};

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      isFold,
      activeKey,
      modalVisible,
      category_color,
      old_obj,
      resetColor
    } = this.state;
    return (
      <div className="analysis-container">
        <ColorModalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.modalContent,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <BsaHeaderComponent
          firstTitle="SNP检测"
          secondTitle="SNP突变频谱分析"
          monitoringCallback={this.monitoringCallback}
        />
        <div className="analysis-process-content">
          <div className="left-process-content" id="left-process-content-trend">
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
                <BsaRecordComponent
                  {...{
                    recordDisabled: true,
                    isDownload: true,
                    isChart: true,
                    exportFile: this.exportFile
                  }}
                />
                <div className="project-overview-other chart-container">
                  <div className="charts charts-spectrum"></div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={mutationSpectrum_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无设置
                  </div>
                  <div className="form-container"></div>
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
                          <div className="modal-content-new-container">
                            <SelectIconColumnComponent
                              value={chartSet.color_name}
                              isValue={true}
                              labelName="图表颜色"
                              selectChartChange={value =>
                                this.selectChartChange(
                                  value,
                                  "chartSet",
                                  "color_name"
                                )
                              }
                            />
                            <IconFontSymbol
                              icon="icon-add_group"
                              iconClass="icon-new-svg"
                              onClick={() => this.modalContent(true)}
                            />
                          </div>
                          <SliderChartInputComponent
                            min={200}
                            max={1000}
                            step={10}
                            title="图表宽度"
                            value={chartSet.rect_width}
                            transparencyChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "rect_width"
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
                          modalTitle="主标题样式"
                          bg_color={themeSet.main_title_color}
                          isValue={true}
                          inputValue={themeSet.main_title}
                          color_button="color-button"
                          title="main_title"
                          title_font="main_title_font"
                          title_size="main_title_size"
                          inputChartChange={(value, key) => {
                            this.formValueChange(value, key, "themeSet");
                          }}
                          fontsizeValue={themeSet.main_title_size}
                          fontValue={themeSet.main_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "themeSet", type);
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
                          color_button="color-button-xAxis-title"
                          title="x_title"
                          title_font="x_title_font"
                          title_size="x_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "xAxisSet")
                          }
                          fontsizeValue={xAxisSet.x_title_size}
                          fontValue={xAxisSet.x_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "xAxisSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={xAxisSet.x_text_color}
                          color_button="color-button-xAxis-text"
                          text_font="x_text_font"
                          text_size="x_text_size"
                          type="tag"
                          rotateValue={xAxisSet.x_text_rotate}
                          fontsizeValue={xAxisSet.x_text_size}
                          fontValue={xAxisSet.x_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "xAxisSet", type);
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
                          color_button="color-button-yAxis-title"
                          title="y_title"
                          title_font="y_title_font"
                          title_size="y_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "yAxisSet")
                          }
                          fontsizeValue={yAxisSet.y_title_size}
                          fontValue={yAxisSet.y_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "yAxisSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={yAxisSet.y_text_color}
                          color_button="color-button-yAxis-text"
                          text_font="y_text_font"
                          text_size="y_text_size"
                          type="tag"
                          rotateValue={yAxisSet.y_text_rotate}
                          fontsizeValue={yAxisSet.y_text_size}
                          fontValue={yAxisSet.y_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "yAxisSet", type);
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
                          color_button="color-button-legend-title"
                          title="legend_title"
                          title_font="legend_title_font"
                          title_size="legend_title_size"
                          inputChartChange={(value, key) =>
                            this.formValueChange(value, key, "legendSet")
                          }
                          fontsizeValue={legendSet.legend_title_size}
                          fontValue={legendSet.legend_title_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "legendSet", type);
                          }}
                        />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          bg_color={legendSet.legend_text_color}
                          color_button="color-button-legend-text"
                          text_font="legend_text_font"
                          text_size="legend_text_size"
                          type="tag"
                          rotateValue={legendSet.legend_text_rotate}
                          fontsizeValue={legendSet.legend_text_size}
                          fontValue={legendSet.legend_text_font}
                          selecteOtherChange={(value, type, key) => {
                            this.formValueChange(value, key, "legendSet", type);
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
export default MutationSpectrum;
