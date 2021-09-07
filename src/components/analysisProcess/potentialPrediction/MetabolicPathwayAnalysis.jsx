import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message } from "antd";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  getOldMethod
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectIconColumnComponent,
  valueArr,
  coloArr,
  SelectAnalysisComponent,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { metabolicPathwayAnalysis_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";
import $ from "jquery";
import AnalysisSetComponentNot from "../../common/AnalysisSetComponentNot";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
import { history } from "../../../App";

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
const long_chapter = "7_function/7.4_path_comparison";
const chapter = "path_comparison";

class MetabolicPathwayAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      chartSet: {
        color_name: "first_color"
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
        y_text_size: "10",
        y_text_font: "Arial",
        y_title_color: "#000000",
        y_text_color: "#000000"
      },
      legendSet: {
        legend_title: "Significance",
        legend_title_font: "Arial",
        legend_title_size: "13",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "13",
        legend_text_color: "#000000"
      },
      width: 0,
      height: 0,
      margin: {
        top: 40,
        bottom: 100,
        left: 50,
        right: 420
      },
      leftWidth: 0,
      minScale: 0,
      maxScale: 0,
      chartData: [],
      barHeight: 20,
      rightRectWidth: 200,
      rightRectHeight: 0,
      allNameArr: [],
      allValueArr: [],
      groupArr: [],
      maxLength_num: 10,
      grp_up: "请选择",
      grp_up_arr: [],
      grp_down: "请选择",
      grp_down_arr: [],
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
      chartData: [],
      updateing: false,
      treat_detail: [],
      isFold: false,
      submitDisable: false,
      category_color: [],
      modalVisible: false,
      old_obj: {}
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
    this.getTreatData(this.state.base_record, "origin");
    this.sequence({
      ...requestParams,
      project_id: this.state.project_id
    });

    this.pathComparisonPubSub = PubSub.subscribe(
      "delRecordTask",
      (type, data) => {
        requestParams = {};
        let recordParams = "origin";
        let { state } = this.props.location;
        if (data.route !== location.pathname) return;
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
      }
    );
    handleFetchPostJson("imdiv/pic2_rlist/", {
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
      }
    });
  }

  resizeChange = name => {
    const resize_node = document.getElementById("left-process-content");
    const { groupArr, category_color, chartSet, old_obj } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      const { rightRectHeight, margin, leftWidth } = this.state;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          groupArr.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartSet.color_name][index];
            obj["name"] = item;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });

          let color_arr = valueArr[chartSet.color_name];
          const old_data = getOldMethod(
            category_color1,
            old_obj,
            color_arr,
            chartSet.color_name
          );

          this.setState(
            {
              category_color: category_color1,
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
            width: clientWidth * 0.2 + margin.left + margin.right + leftWidth,
            height: rightRectHeight + margin.top + margin.bottom,
            rightRectWidth: clientWidth * 0.2
          },
          () => {
            if (!this.state.message_tip) {
              this.createMetabolicPathway();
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

  selectChangeOther = (value, name) => {
    if (value !== "请选择") {
      if (name === "grp_up" && value === this.state.grp_down) {
        message.warning("前后选择的组别不能相同");
      } else if (name === "grp_down" && value === this.state.grp_up) {
        message.warning("前后选择的组别不能相同");
      } else {
        this.setState({
          [name]: value
        });
      }
    } else {
      this.setState({
        [name]: value
      });
    }
  };

  getTreatData = (value, type, set) => {
    let params;
    if (type === "origin") {
      params = {
        project_id: this.state.project_id
      };
    } else {
      params = {
        project_id: this.state.project_id,
        base_record: value
      };
    }

    handleFetchPostJson("imdiv/pic2_treat/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (type === "origin") {
          const groupList = res.data.treat_detail;
          const detailArr = ["请选择"];
          groupList[0][Object.keys(groupList[0])[0]].forEach(item => {
            detailArr.push(Object.keys(item)[0]);
          });

          this.setState({
            grp_up_arr: detailArr,
            grp_down_arr: detailArr
          });
        } else {
          const detailArr = ["请选择"];
          if (res.data.treat_detail.arr) {
            res.data.treat_detail.arr.forEach(item => {
              if (item.status) {
                detailArr.push(item.group);
              }
            });
          }
          if (type === "select") {
            this.setState({
              grp_up_arr: detailArr,
              grp_down_arr: detailArr
            });
          } else {
            this.setState({
              grp_up_arr: detailArr,
              grp_down_arr: detailArr
            });
          }
        }

        if (set) {
          if (value === "origin") {
            this.setState({
              grp_up: this.state.origin_grp_up,
              grp_down: this.state.origin_grp_down
            });
          } else {
            this.setState({
              grp_up: "请选择",
              grp_down: "请选择"
            });
          }
        }
      } else {
        message.error(res.data.message);
      }
    });
  };

  selectChange = (name, value) => {
    this.setState(
      {
        [name]: value,
        treat_detail: this.state.originRecord[
          this.state.recordArr.indexOf(value)
        ].treat_detail
      },
      () => {
        if (value == "origin") {
          this.getTreatData(value, "origin", "set");
        } else {
          this.getTreatData(value, "select", "set");
        }
      }
    );
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    this.resizeChange("color_name");
    this.setState({
      chartSet: chartSet
    });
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
    this.setState({
      themeSet: themeSet,
      xAxisSet: xAxisSet,
      yAxisSet: yAxisSet,
      legendSet: legendSet
    });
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
        let legend_text = d3.selectAll(".legend-text");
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
            d3.selectAll(".legend-text").attr("fill", `#${hex}`);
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

  createMetabolicPathway = () => {
    const {
      width,
      height,
      margin,
      leftWidth,
      minScale,
      maxScale,
      rightRectHeight,
      rightRectWidth,
      barHeight,
      allNameArr,
      allValueArr,
      groupArr,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      category_color
    } = this.state;

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "metabolicPathwayAnalysis")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#metabolicPathwayAnalysis").offset().left - $(".charts").offset().left;

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr("transform", `translate(${margin.left + leftWidth},${margin.top})`)
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("height", rightRectHeight)
      .attr("width", rightRectWidth)
      .attr("stroke", "#000000")
      .attr("stroke-width", "2")
      .attr("fill", "none");
    const xScale = d3
      .scaleLinear()
      .range([0, rightRectWidth])
      .domain([
        minScale - 2 >= 0 ? 0 : minScale - 2,
        maxScale + 2 <= 0 ? 0 : maxScale + 2
      ]);

    const xAxis = d3.axisBottom(xScale).ticks(6).tickPadding(6);

    svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left + leftWidth},${rightRectHeight + margin.top})`
      )
      .attr("class", "xAxis-container")
      .call(xAxis)
      .call(g => {
        g.selectAll(".tick")
          .selectAll("line")
          .attr("stroke", "#000000")
          .attr("stroke-width", "1");
        g.selectAll("text")
          .attr("class", "xAxis-text")
          .attr("fill", xAxisSet.x_text_color)
          .attr("font-size", xAxisSet.x_text_size)
          .attr("font-family", xAxisSet.x_title_font);
      });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left + leftWidth},${margin.top})`)
      .attr("class", "left-line-container")
      .selectAll(".left-line")
      .data(allNameArr)
      .enter()
      .append("line")
      .attr("class", "left-line-detail")
      .attr("x1", -5)
      .attr("y1", (d, i) => {
        return i * barHeight + barHeight / 2 + 2;
      })
      .attr("x2", 0)
      .attr("y2", (d, i) => {
        return i * barHeight + barHeight / 2 + 2;
      })
      .attr("stroke", "#000000");

    svg
      .append("g")
      .attr("transform", `translate(${margin.left + leftWidth},${margin.top})`)
      .attr("class", "left-text-container")
      .selectAll(".left-text")
      .data(allNameArr)
      .enter()
      .append("text")
      .attr("class", "yAxis-text")
      .text(d => {
        return d;
      })
      .attr("x", -10)
      .attr("y", (d, i) => {
        return i * barHeight + barHeight / 2 + 5;
      })
      .attr("text-anchor", "end")
      .attr("fill", yAxisSet.x_text_color)
      .attr("font-family", yAxisSet.x_text_font)
      .attr("font-size", yAxisSet.x_text_size);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .attr(
        "transform",
        `translate(${(width + margin.left - margin.right) / 2},${
          margin.top / 2
        })`
      )
      .append("text")
      .attr("class", "main-title-text")
      .text(themeSet.main_title)
      .attr("text-anchor", "middle")
      .attr("fill", themeSet.main_title_color)
      .attr("font-family", themeSet.main_title_font)
      .attr("font-size", themeSet.main_title_size);

    svg
      .append("g")
      .attr("class", "xAxis-title-container")
      .attr(
        "transform",
        `translate(${(width + margin.left - margin.right) / 2},${
          height - margin.bottom / 2
        })`
      )
      .append("text")
      .attr("class", "xAxis-title-text")
      .text(xAxisSet.x_title)
      .attr("text-anchor", "middle")
      .attr("fill", xAxisSet.x_title_color)
      .attr("font-family", themeSet.x_title_font)
      .attr("font-size", xAxisSet.x_title_size);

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

    const rectArr = [];
    allValueArr.forEach((item, index) => {
      let obj = {};
      obj["x"] = item.value < 0 ? xScale(item.value) : xScale(0);
      obj["y"] = index * barHeight;
      obj["width"] =
        item.value > 0
          ? xScale(item.value) - xScale(0)
          : xScale(0) - xScale(item.value);
      obj["height"] = barHeight;
      obj["group"] = item.group;
      obj["name"] = item.name;
      obj["value"] = item.value;
      obj["description"] = item.description;
      rectArr.push(obj);
    });

    svg
      .append("g")
      .attr("transform", `translate(${margin.left + leftWidth},${margin.top})`)
      .attr("class", "bar-container")
      .selectAll(".bar-detail")
      .data(rectArr)
      .enter()
      .append("rect")
      .attr("y", d => {
        return d.y + 2;
      })
      .attr("x", xScale(0))
      .attr("height", barHeight)
      .attr("fill", d => {
        return category_color[groupArr.indexOf(d.group)].color;
      })
      .attr("stroke", "#000000")
      .attr("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            e.value < 0
              ? leftWidth + margin.left + xScale(0) + 5 + offsetX + "px"
              : leftWidth +
                  margin.left +
                  e.width +
                  xScale(0) +
                  5 +
                  offsetX +
                  "px"
          )
          .style("top", margin.top + e.y + 5 + "px");
        d3.select(".data-tips1").text(e.description);
        d3.select(".value-tips1").text(e.value);
      })
      .on("mouseout", function () {
        d3.select(".tips-content1").style("display", "none");
      })
      .transition()
      .duration(1000)
      .attr("x", d => {
        return d.x;
      })
      .attr("width", d => {
        return d.width;
      });

    let legend_container = svg
      .append("g")
      .attr("class", "legend-container")
      .attr(
        "transform",
        `translate(${margin.left + leftWidth + rightRectWidth + 30},${
          margin.top + 50
        })`
      );

    legend_container
      .append("g")
      .attr("class", "legend-rect-container")
      .selectAll(".legend-rect-detail")
      .data(groupArr)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d, i) => {
        return i * 15 + 10 * i;
      })
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", (d, i) => {
        return category_color[i].color;
      });

    legend_container
      .append("g")
      .attr("class", "legend-text-container")
      .selectAll(".legend-text-detail")
      .data(groupArr)
      .enter()
      .append("text")
      .attr("class", "legend-text")
      .text(d => {
        return d;
      })
      .attr("x", 20)
      .attr("y", (d, i) => {
        return i * 15 + 10 * i + 10;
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
  };

  componentWillUnmount() {
    removeColPickMethod();
    PubSub.unsubscribe(this.pathComparisonPubSub);
  }

  swapClick = () => {
    this.state.grp_up = [
      this.state.grp_down,
      (this.state.grp_down = this.state.grp_up)
    ][0];
    this.forceUpdate();
  };

  submitClick = () => {
    if (this.state.grp_down === "请选择" || this.state.grp_up === "请选择") {
      message.warning("请选择比较组别!");
      return false;
    }
    const treat_detail = this.state.treat_detail;
    if (treat_detail.arr) {
      let groups = [],
        a_group = [],
        b_group = [];
      treat_detail.arr.forEach(item => {
        if (item.status) {
          groups.push(item.group);
        }
        if (item.group === this.state.grp_up) {
          item.list.forEach(data => {
            if (data.status) {
              a_group.push(data.value);
            }
          });
        }
        if (item.group === this.state.grp_down) {
          item.list.forEach(data => {
            if (data.status) {
              b_group.push(data.value);
            }
          });
        }
      });

      if (a_group.length < 3 || a_group.length < 3) {
        message.warning("进行比较的组的样本数≥3");
        return false;
      }

      if (groups.length < 2) {
        message.warning("分组数必须≥2");
        return false;
      }
    } else {
      const treat_detail = this.state.treat_detail;
      const treat_backup = treat_detail[0];
      let keys = Object.keys(treat_backup)[0];
      let groups = [],
        a_group = [],
        b_group = [];
      treat_backup[keys].forEach(item => {
        groups.push(Object.keys(item)[0]);
        if (Object.keys(item)[0] === this.state.grp_up) {
          item[this.state.grp_up].forEach(data => {
            a_group.push(data);
          });
        }
        if (Object.keys(item)[0] === this.state.grp_down) {
          item[this.state.grp_down].forEach(data => {
            b_group.push(data);
          });
        }
      });

      if (a_group.length < 3 || a_group.length < 3) {
        message.warning("进行比较的组的样本数≥3");
        return false;
      }

      if (groups.length < 2) {
        message.warning("分组数必须≥2");
        return false;
      }
    }
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/path_com/", {
      project_id: this.state.project_id,
      chapter: chapter,
      grp_up: this.state.grp_up,
      grp_down: this.state.grp_down,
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
    handleFetchPostJson("imdiv/pathcom_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (
          res.data.table.messages ||
          JSON.stringify(res.data.table.plot_data[0]) == "{}"
        ) {
          message.warning(
            "分析完成，" + res.data.table.messages ||
              "分析参数不符合分析要求，不能绘图"
          );
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const metabolicPathwayAnalysisData =
            [...res.data.table.plot_data] || [];

          let allNameLengthArr = [],
            allValueArr = [],
            leftWidth = 0,
            minScale = 0,
            maxScale = 0,
            allNameArr = [],
            groupArr = [];
          metabolicPathwayAnalysisData.forEach(item => {
            let obj = {};
            allNameLengthArr.push(item.name ? item.name.length : 0);
            allNameArr.push(item.name);
            obj["group"] = item.group;
            obj["value"] = item.value;
            obj["name"] = item.name;
            obj["description"] = item.description ? item.description : "";
            allValueArr.push(obj);
            groupArr.push(item.group);
          });

          leftWidth = d3.max(allNameLengthArr, d => {
            return d;
          });

          minScale = d3.min(allValueArr, d => {
            return d.value;
          });

          maxScale = d3.max(allValueArr, d => {
            return d.value;
          });

          this.setState(
            {
              leftWidth: leftWidth * this.state.maxLength_num,
              minScale: Math.round(minScale),
              maxScale: Math.floor(maxScale),
              chartData: metabolicPathwayAnalysisData,
              rightRectHeight: this.state.barHeight * allValueArr.length + 4,
              allNameArr: allNameArr,
              allValueArr: allValueArr,
              groupArr: [...new Set(groupArr)]
            },
            () => {
              this.resizeChange("color_name");
              this.getTreatData(
                res.data.base_record,
                res.data.base_record == null ||
                  res.data.base_record === "origin"
                  ? "origin"
                  : "select"
              );
            }
          );
        }
        const table_data = res.data.table.table_data || [];
        const originalResponse = dataReorganization(table_data);
        if (res.data.base_record == null || res.data.base_record == "origin") {
          this.setState({
            origin_grp_down: res.data.grp_down,
            origin_grp_up: res.data.grp_up
          });
        }
        this.setState(
          {
            base_record:
              res.data.base_record == null ? "origin" : res.data.base_record,
            treat_detail: res.data.treat_detail ? res.data.treat_detail : [],
            grp_down: res.data.grp_down,
            grp_up: res.data.grp_up,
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
    const svg = document.querySelector("#metabolicPathwayAnalysis");
    if (svg == null) {
      message.info("绘图失败，暂不支持下载！");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "代谢通路差异分析",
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
    const svg = document.querySelector("#metabolicPathwayAnalysis");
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
        prefix: "代谢通路差异分析图",
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = () => {
    this.setState({
      modalVisible: false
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

  render() {
    const {
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,
      legendSet,
      recordArr,
      base_record,
      newPlan,
      recordValue,
      dataSource,
      columns,
      loading,
      plainOptions,
      grp_up_arr,
      grp_down_arr,
      grp_up,
      grp_down,
      updateing,
      submitDisable,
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
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartSet.color_name,
            reset: resetColor,
            old_obj: old_obj
          }}
        />
        <HeaderComponent
          firstTitle="功能潜能预测"
          secondTitle="代谢通路差异分析"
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
                        <span
                          className="data-tips1"
                          style={
                            {
                              // width: "150px",
                              // display: "inline-block"
                              // overflow: "hidden",
                              // textOverflow: "ellipsis",
                              // whiteSpace: "nowrap"
                            }
                          }
                        ></span>
                      </div>
                      <div>
                        <span>logFC :</span>
                        <span className="value-tips1"></span>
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
                    title="代谢通路差异分析表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName="代谢通路差异分析表"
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
                  <CollapseComponent
                    collapseData={metabolicPathwayAnalysis_data}
                  />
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
                      tipContents='该分析数据来自于"PICRUSt2分析"章节分析记录，若对应分析记录被删除，本章节将不能进行分析。'
                    />

                    <AnalysisSetComponentNot
                      base_record={base_record}
                      treat_detail={this.state.treat_detail}
                    />

                    <SelectAnalysisComponent
                      value={grp_up}
                      selectOptionsArr={grp_up_arr}
                      labelName="上调组"
                      selectChange={value =>
                        this.selectChangeOther(value, "grp_up")
                      }
                      isValue={true}
                    />

                    <div
                      style={{
                        display: "inline-block",
                        position: "relative",
                        top: "-10px",
                        left: "180px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.swapClick}
                    >
                      <Icon type="swap" rotate={90} />
                    </div>
                    <SelectAnalysisComponent
                      value={grp_down}
                      selectOptionsArr={grp_down_arr}
                      labelName="对照组"
                      selectChange={value =>
                        this.selectChangeOther(value, "grp_down")
                      }
                      isValue={true}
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
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <div className="modal-content-new-container">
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
                            <IconFontSymbol
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContent}
                            />
                          </div>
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
                          isValue={true}
                          inputValue={legendSet.legend_title}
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

export default MetabolicPathwayAnalysis;
