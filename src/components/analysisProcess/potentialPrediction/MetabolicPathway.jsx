import React, { Component } from "react";
import * as d3 from "d3";
import PubSub from "pubsub-js";
import { Tabs, Icon, Collapse, message, Tooltip, Dropdown, Menu } from "antd";
import ColorModalComponent from "../../common/plotCommon/ColorModalComponent";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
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
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  SelectIconColumnComponent,
  SelectComponent,
  valueArr,
  coloArr,
  IconFoldComponent
} from "../../common/analysisCommon/FormComponent";
import store from "../../../redux/config/Store";
import { metabolicPathway_data } from "../../../utils/collapseData";
import $ from "jquery";
import { handleFetchPostJson } from "../../../request/request";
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

const flatArr = [
  {
    name: "总体二级功能类群统计表",
    type: "originalTable"
  },
  {
    name: "样本二级功能类群统计表 ",
    type: "sampleTable"
  },
  {
    name: "样本功能类群统计表",
    type: "levelTable"
  }
];
const long_chapter = "7_function/7.3_path_stats";
const chapter = "path_stats";

class MetabolicPathway extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        color_name: "first_color",
        panel_color: "#cccccc"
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
      width: 0,
      height: 0,
      margin: {
        top: 40,
        bottom: 100,
        left: 50,
        right: 10
      },
      groupTextMaxLength: 0,
      scale_num: 5, //竖直白色条纹的距离
      translate_num: 10, //第一条竖线距左端的距离
      scale: 5,
      scale_max: 0,
      lineHeight: 2,
      cellHeight: 15,
      newChartData: [],
      maxLength: 0,
      maxLength_num: 6,
      base_record: "origin",
      method: "abund",
      recordVaue: "origin",
      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,
      recordArr: [],
      activeKey: "1",
      newPlan: true,
      chartData: [],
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
      isFold: false,
      submitDisable: false,
      tableTitle: "总体二级功能类群统计表",
      category_color: [],
      modalVisible: false,
      old_obj: {}
    };
  }

  componentDidMount() {
    window.addEventListener("resize", () => {
      this.resizeChange();
    });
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
    this.pathStatsPubSub = PubSub.subscribe("delRecordTask", (type, data) => {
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
    });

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
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;

      if (!this.state.message_tip) {
        const {
          newChartData,
          chartData,
          margin,
          cellHeight,
          lineHeight,
          scale_arr,
          maxLength,
          maxLength_num,
          groupTextMaxLength,
          category_color,
          chartSet,
          old_obj
        } = this.state;
        if (clientWidth != null && clientHeight != null) {
          let category_color1 = [];
          if (category_color.length == 0 || name == "color_name") {
            chartData.forEach((item, index) => {
              let obj = {};
              obj["color"] = valueArr[chartSet.color_name][index];
              obj["name"] = item.group;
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
              width:
                (scale_arr.length <= 5
                  ? clientWidth * 0.09
                  : clientWidth * 0.06) *
                  scale_arr.length +
                margin.left +
                margin.right +
                maxLength * maxLength_num +
                groupTextMaxLength,
              height:
                newChartData.length * lineHeight +
                newChartData.length * cellHeight +
                chartData.length * cellHeight +
                (chartData.length - 1) * cellHeight +
                margin.top +
                margin.bottom,
              scale_num:
                this.state.types == "abund"
                  ? clientWidth * 0.05
                  : clientWidth * 0.09
            },
            () => {
              this.creatMetabolicPathway();
            }
          );
        }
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

  radioChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value,
      treat_detail: this.state.originRecord[this.state.recordArr.indexOf(value)]
        .treat_detail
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

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    chartSet[name] = value;
    if (obj_name === "chartSet") {
      if (name === "color_name") {
        this.resizeChange("color_name");
        this.setState({
          chartSet: chartSet
        });
      } else {
        d3.select(".right-rect-container")
          .selectAll("rect")
          .attr("fill", value);
        d3.select(".right-text-container")
          .selectAll("text")
          .attr("fill", value == "#cccccc" ? "#000000" : "#ffffff");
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
    PubSub.unsubscribe(this.pathStatsPubSub);
  }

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
      chartSet,
      xAxisSet,
      yAxisSet,
      themeSet,
      scale_num,
      translate_num,
      maxLength,
      maxLength_num,
      scale_max,
      groupTextMaxLength,
      category_color
    } = this.state;

    const rect_height =
      newChartData.length * lineHeight +
      newChartData.length * cellHeight +
      chartData.length * cellHeight +
      (chartData.length - 1) * cellHeight;

    d3.selectAll(".charts").select("svg").remove();

    const svg = d3
      .select(".charts")
      .append("svg")
      .attr("id", "metabolicPathway")
      .attr("width", width)
      .attr("height", height);

    const offsetX =
      $("#metabolicPathway").offset().left - $(".charts").offset().left;

    svg
      .append("g")
      .attr("class", "rect-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", scale_arr.length * scale_num + 20)
      .attr("height", rect_height)
      .attr("fill", "#dddddd");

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

    //纵向的白色线条
    const line_arr = [];
    scale_arr.forEach((item, index) => {
      let obj = {};
      obj["x1"] = translate_num + index * scale_num;
      obj["y1"] = 0;
      obj["x2"] = translate_num + index * scale_num;
      obj["y2"] = rect_height;
      line_arr.push(obj);
    });

    svg
      .append("g")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
        `translate(${margin.left + maxLength * maxLength_num},${
          margin.top + rect_height + 5
        })`
      )
      .selectAll("xaxis-text")
      .data(scale_arr)
      .enter()
      .append("text")
      .attr("class", "xAxis-text")
      .text(d => {
        return d;
      })
      .attr("x", (d, i) => {
        return translate_num + i * scale_num;
      })
      .attr("y", 0 + 15)
      .attr("text-anchor", "middle")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("font-size", `${xAxisSet.x_text_size}`);

    svg
      .append("g")
      .attr("class", "xaxis-scale-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${
          margin.top + rect_height
        })`
      )
      .selectAll("xaxis-scale")
      .data(scale_arr)
      .enter()
      .append("line")
      .attr("x1", (d, i) => {
        return translate_num + i * scale_num;
      })
      .attr("y1", 0)
      .attr("x2", (d, i) => {
        return translate_num + i * scale_num;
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

      rightRectObj["rectOriginX"] = scale_arr.length * scale_num;
      rightRectObj["rectOriginY"] =
        item.prevLength * (cellHeight + lineHeight) + index * cellHeight * 2;
      rightRectObj["rectWidth"] = scale_num;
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
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
      .attr("width", scale_arr.length * scale_num + 20 + "px")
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
        obj["rectOriginX"] = translate_num;
        obj["rectOriginY"] =
          item.prevSum + (cellHeight + cellHeight * i) + i * lineHeight - 3;
        obj["rectHeight"] = 8;
        obj["rectWidth"] =
          (data.value / scale_max) * (scale_num * (scale_arr.length - 1));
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
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
      .attr("width", scale_arr.length * scale_num + 20 + "px")
      .attr("fill", "#ffffff");

    svg
      .append("g")
      .attr("class", "left-scale-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".left-scale-text")
      .data(leftScaleArr)
      .enter()
      .append("text")
      .attr("class", "yAxis-text")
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
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-family", yAxisSet.y_text_font)
      .attr("font-size", `${yAxisSet.y_text_size}px`);

    svg
      .append("g")
      .attr("class", "rect-value-bar-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
        return category_color[d.colorIndex].color; //color[d.colorIndex];
      })
      .style("cursor", "pointer")
      .on("mouseover", function (e) {
        d3.select(".tips-content1")
          .style("display", "block")
          .style(
            "left",
            margin.left +
              maxLength * maxLength_num +
              e.rectOriginX +
              e.rectWidth +
              10 +
              offsetX +
              "px"
          )
          .style("top", margin.top + e.rectOriginY + "px");
        d3.select(".data-tips1").text(e.name);
        d3.select(".value-tips1").text(e.value);
      })
      .on("mouseout", function () {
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
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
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
      .attr("width", groupTextMaxLength)
      .attr("fill", chartSet.panel_color);

    svg
      .append("g")
      .attr("class", "right-text-container")
      .attr(
        "transform",
        `translate(${margin.left + maxLength * maxLength_num},${margin.top})`
      )
      .selectAll(".right-text")
      .data(rightRectArr)
      .enter()
      .append("text")
      .text(d => {
        return d.text;
      })
      .attr("x", d => {
        return d.rectOriginX + groupTextMaxLength / 2;
      })
      .attr("y", d => {
        return d.rectOriginY + d.rectHeight / 2 + 5;
      })
      .attr("text-anchor", "middle")
      .attr("fill", chartSet.panel_color === "#cccccc" ? "#000000" : "#FFFFFF")
      .attr("font-family", "Arial")
      .attr("font-size", "15px");
  };

  submitClick = () => {
    this.setState({
      updateing: true
    });
    handleFetchPostJson("imdiv/path_stats/", {
      project_id: this.state.project_id,
      chapter: chapter,
      method: this.state.method,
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
    handleFetchPostJson("imdiv/path_plot/", params).then(res => {
      if (res.data && res.data.code === 2000) {
        if (res.data.table.messages) {
          message.warning(res.data.table.messages);
          this.state.message_tip = true;
        } else {
          this.state.message_tip = false;
          const chartData = [...res.data.table.plot_data] || [];
          const xAxisSet = this.state.xAxisSet;
          const newChartData = [],
            allValueArr = [],
            groupText = [];
          chartData.forEach(item => {
            item.detail.forEach(data => {
              newChartData.push(data.value);
              allValueArr.push(data.name ? data.name.length : 0);
              groupText.push(item.group ? item.group.length : 0);
            });
          });

          const num = d3.max(newChartData, d => {
            return d;
          });
          const maxLength = d3.max(allValueArr, d => {
            return d;
          });
          const groupTextMaxLength = d3.max(groupText, d => {
            return d;
          });
          let scale_other = 0;
          if (num > 100000) {
            scale_other = 40000;
          } else if (num <= 100000 && num >= 50000) {
            scale_other = 20000;
          } else if (num < 50000 && num >= 10000) {
            scale_other = 6000;
          } else if (num < 10000 && num >= 1000) {
            scale_other = 1000;
          } else if (num >= 200 && num < 1000) {
            scale_other = 100;
          } else if (num < 200 && num >= 60) {
            scale_other = 50;
          } else if (num >= 20 && num < 60) {
            scale_other = 10;
          } else {
            scale_other = 5;
          }

          //求出刻度的最大值
          const scale_max = Math.floor(num / scale_other) * scale_other;
          //求出所有被五整除的数字
          const scale_arr = [];
          for (let i = 0; i <= scale_max; i++) {
            if (i % scale_other == 0) {
              scale_arr.push(i);
            }
          }

          if (res.data.method == "abund") {
            xAxisSet["x_title"] = "Relative Abundance";
            this.state.types = "abund";
          } else {
            xAxisSet["x_title"] = "Count";
            this.state.types = "counts";
          }

          this.setState(
            {
              method: res.data.method,
              scale_arr: scale_arr,
              newChartData: newChartData,
              maxLength: maxLength,
              scale_max: scale_max,
              groupTextMaxLength: groupTextMaxLength * 8,
              chartData: [...res.data.table.plot_data]
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        }
        const table_data = res.data.table.table_data || [];
        const sample_data = res.data.table.sample_table_data || [];
        const level_data = res.data.table.sample_table_hie_data || [];
        const originalTable = dataReorganization(table_data);
        const sampleTable = dataReorganization(sample_data);
        const levelTable = dataReorganization(level_data);
        this.setState(
          {
            base_record:
              res.data.base_record == null ? "origin" : res.data.base_record,
            treat_detail: res.data.treat_detail ? res.data.treat_detail : [],
            columns: originalTable.columns,
            originalData: originalTable.data,
            columns_backend: originalTable.columns,
            plainOptions: originalTable.plainOptions,
            dataSource: originalTable.data,
            loading: false,
            reSet: true,
            originalTable,
            sampleTable,
            levelTable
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
      prefix: "代谢通路统计",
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
        prefix: "代谢通路统计",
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
      yAxisSet,
      xAxisSet,
      recordArr,
      base_record,
      method,
      newPlan,
      recordValue,
      dataSource,
      columns,
      loading,
      plainOptions,
      updateing,
      submitDisable,
      tableTitle,
      modalVisible,
      category_color,
      old_obj,
      resetColor
    } = this.state;

    const menu = (
      <Menu>
        {flatArr.map(item => (
          <Menu.Item
            key={item.type}
            onClick={() => {
              let tableData = this.state[item.type];
              this.setState(
                {
                  tableTitle: item.name,
                  columns: tableData ? tableData.columns : [],
                  columns_backend: tableData ? tableData.columns : [],
                  plainOptions: tableData ? tableData.plainOptions : [],
                  dataSource: tableData ? tableData.data : [],
                  reSet: true
                },
                () => {
                  this.setState({
                    reSet: false
                  });
                }
              );
            }}
          >
            <div
              style={{
                textAlign: "center",
                color: tableTitle === item.name ? "#1d6af2" : "inherit"
              }}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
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
        <HeaderComponent firstTitle="功能潜能预测" secondTitle="代谢通路统计" />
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
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview asvOtu-project-overview">
                  <Tooltip
                    title={
                      <span>
                        本表仅展示部分数据，
                        <br />
                        可点击下载全部数据
                      </span>
                    }
                    placement="top"
                    overlayStyle={{ whiteSpace: "nowrap" }}
                  >
                    <Dropdown
                      trigger={["click"]}
                      overlay={menu}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("asvOtu");
                      }}
                    >
                      <div id="asvOtu">
                        <IconFont
                          icon="icon-g_form"
                          style={{ marginRight: "5px" }}
                        />
                        <span>表格切换</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </Tooltip>
                  <TableTitleComponent
                    title={tableTitle}
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    dataSource={dataSource}
                    columns={columns}
                    reSet={this.state.reSet}
                    fileName={tableTitle}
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
                  <CollapseComponent collapseData={metabolicPathway_data} />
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
                    <RadioAnalysisComponent
                      labelName="显示类型"
                      radioValue={method}
                      radioList={[
                        { value: "abund", name: "丰度统计图" },
                        {
                          value: "occur",
                          name: "数量统计图"
                        }
                      ]}
                      radioChange={value => this.radioChange(value, "method")}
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
                              icon={"icon-add_group"}
                              iconClass="icon-new-svg"
                              onClick={this.modalContent}
                            />
                          </div>
                          <SelectComponent
                            labelName="面板颜色"
                            selectOptionsArr={[
                              { name: "默认", value: "#cccccc" },
                              { name: "橙色", value: "#FF6600" },
                              { name: "绿色", value: "#009966" },
                              { name: "蓝色", value: "#3B4992" }
                            ]}
                            value={chartSet.panel_color}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "panel_color"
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
