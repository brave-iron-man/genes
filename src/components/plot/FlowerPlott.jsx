import * as d3 from "d3";
import $ from "jquery";
import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";

import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";

import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import {
  discreteColors_first,
  discreateColorIconSpecies,
  discreateColorSpecies
} from "../../utils/colorsSet";
import { font_list } from "../../utils/commonData";
import "./../../style/diffVenn.less";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import {
  TooltipComponent,
  CloudTitleComponent,
  CustomColorComponent,
  SliderIconComponent,
  FontSizeComponent,
  discreteColorsCollection,
  SelectComponent,
  SelectBgComponent,
  SingleCheckbox
} from "../common/plotCommon/PlotComponent";
import {
  InputAddonComponent,
  MultiCheckboxComponent,
  SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";

import { history } from "../../App";

const { Panel } = Collapse;

const flowerPetalArr = ["5", "10", "15", "20", "30", "40", "50", "60"];

const collapseChangeArr = [
  {
    type: "chartSet",
    id: "#chartSet-flower-center-color",
    classColor: "center_color"
  },
  {
    type: "subtitleSet",
    id: "#chartSet-main-title-color",
    classColor: "main_title_color"
  },
  {
    type: "labelSet",
    id: "#chartSet-labelSet-class-color",
    classColor: "class_color"
  },
  {
    type: "labelSet",
    id: "#chartSet-label-number-color",
    classColor: "number_color"
  },
  {
    type: "labelSet",
    id: "#chartSet-label-center-color1",
    classColor: "center_color1"
  }
];

const axisDis = 5;
const topWidthDis = 20;
const topHeightDis = 30;
const dis = 5;
const bottomWidthDis = 10;
const bottomHeightDis = 10;
const padding = {
  top: 10,
  bottom: 20,
  left: 20,
  right: 20
};
export default class VariWidthBarplot extends Component {
  state = {
    tab: 0,
    columns: [],
    dataSource: [],
    loading: false,
    project_id: "",
    submitState: 0,
    plot_file_path: "",
    updateTxt: "更新绘图",
    activeKey: [],

    width: 600,
    height: 500,

    flower_data: [
      {
        sample: "B_vs_C",
        value: 560
      },
      {
        sample: "A_vs_B",
        value: 96
      },
      {
        sample: "A_vs_C",
        value: 800
      },
      {
        sample: "A_vs_D",
        value: 90
      },
      {
        sample: "B_vs_D",
        value: 55
      },
      {
        sample: "C_vs_D",
        value: 77
      },
      {
        sample: "A_vs_E",
        value: 66
      },
      {
        sample: "B_vs_E",
        value: 86
      },
      {
        sample: "C_vs_E",
        value: 81
      },
      {
        sample: "D_vs_E",
        value: 78
      }
    ],
    flower_center: 36,

    color_name1: "Classic",
    flowerWidth: 10,
    flowerLength: 60,
    center_color: "rgb(241, 43, 11)",
    opacity: 0.5,

    color_name2: "NPG",

    class_family: "Arial",
    class_size: "12",
    class_color: "#000000",
    number_family: "Arial",
    number_size: "12",
    number_color: "#000000",
    center_family: "Arial",
    center_size: "12",
    center_color1: "#FFFFFF",
    labelSelect: [
      {
        checked: true
      },
      {
        checked: true
      },
      {
        checked: true
      }
    ],

    main_title: "123",
    main_title_color: "#333333",
    main_title_size: "12",
    main_title_font: "Arial",

    x_title: "456",
    x_title_font: "Arial",
    x_title_size: 12,
    x_text_size: 12,
    x_text_font: "Arial",
    x_text_rotate: 0,
    x_title_color: "#333333",
    x_text_color: "#000000",

    y_title: "789",
    y_title_font: "Arial",
    y_title_size: 12,
    y_text_size: 12,
    y_text_font: "Arial",
    y_title_color: "#333333",
    y_text_color: "#000000",

    show_node_label: true,
    show_number_label: true,
    show_center_label: true
  };

  componentDidMount() {
    this.drawFlower();
    $(window).bind("resize", this.resizeFn);
    //   const { state } = this.props.location;
    //   let storageState = sessionStorage.getItem("VariWidthBarplot");
    //   if (state && state.project_id) {
    //     this.sampleFn("preview");
    //     this.resultPreview(state.project_id);
    //   } else if (storageState) {
    //     this.setState(
    //       {
    //         ...JSON.parse(storageState),
    //       },
    //       () => {
    //         this.drawVariwide("storage");
    //         this.collapseChange(this.state.activeKey);
    //       }
    //     );
    //   } else {
    //     this.sampleFn("default");
    //   }
  }

  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
  }

  //   // 示例接口
  //   sampleFn = (type) => {
  //     handleFetchGet(cloudApi.VariWidthBarplot)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           let obj = {};
  //           if (type === "default") {
  //             const tableObj = columnsData(data.input);
  //             obj = {
  //               columns: tableObj.columns,
  //               dataSource: tableObj.data,
  //               plot_file_path: data.input.data_path,
  //               barData: data.plot_data.barData,
  //             };
  //           }
  //           obj.submitState = 0;
  //           this.setState(obj, () => {
  //             if (data.code === 2000 && type === "default") {
  //               this.drawVariwide("origin");
  //             }
  //           });
  //         } else {
  //           message.error(data.message);
  //         }
  //       })
  //       .catch((err) => {
  //         message.error("获取数据失败！");
  //       });
  //   };

  //   // 提交分析
  //   submitImg = () => {
  //     const { loading, plot_file_path } = this.state;
  //     if (loading) {
  //       return;
  //     } else if (!plot_file_path) {
  //       message.warning("请上传数据文件！");
  //       return;
  //     }
  //     let params = this.saveArg();
  //     this.setState({
  //       submitState: 2,
  //     });
  //     handleFetchPostJson(cloudApi.VariWidthBarplot, {
  //       input: plot_file_path,
  //       plot_param: params,
  //     })
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           history.replace(location.pathname);
  //           let obj = {};
  //           obj = {
  //             updateState: 2,
  //             barData: data.plot_data.bardata,
  //             submitState: 1,
  //             tab: 1,
  //             project_id: data.project_id,
  //           };
  //           this.setState(obj);
  //         } else {
  //           message.error(data.message);
  //         }
  //         this.setState(
  //           {
  //             loading: false,
  //           },
  //           () => {
  //             if (data.code === 2000) {
  //               this.drawVariwide();
  //               this.storageSetItem();
  //             }
  //           }
  //         );
  //       })
  //       .catch((err) => {
  //         this.setState({
  //           submitState: 0,
  //           loading: false,
  //         });
  //       });
  //   };

  //   // 更新
  //   updateFn = () => {
  //     const { project_id } = this.state;
  //     if (!project_id) return;
  //     handleFetchPut(cloudApi.VariWidthBarplot, {
  //       project_id: project_id,
  //       plot_param: this.saveArg(),
  //     })
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           history.replace(location.pathname);
  //           this.storageSetItem();
  //         } else {
  //           message.error(data.message);
  //         }
  //       })
  //       .catch(() => {
  //         message.error("更新失败！");
  //       });
  //   };
  //   // 结果预览
  //   resultPreview = (id) => {
  //     handleFetchGet(`${cloudApi.VariWidthBarplot}/${id}`)
  //       .then(({ data }) => {
  //         if (data.code === 2000) {
  //           const tableObj = columnsData(data.input);
  //           this.setState(
  //             {
  //               tab: 1,
  //               project_id: id,
  //               updateState: 2,
  //               submitState: 1,
  //               ...data.param_data,
  //               columns: tableObj.columns,
  //               dataSource: tableObj.data,
  //               plot_file_path: data.input.path,
  //               barData: data.plot_data.bardata,
  //             },
  //             () => {
  //               this.storageSetItem();
  //               this.drawVariwide("preview");
  //             }
  //           );
  //         } else {
  //           message.error(data.message);
  //         }
  //       })
  //       .catch((err) => {
  //         message.error("获取失败！");
  //       });
  //   };

  //flower绘图
  drawFlower = () => {
    let {
      // width,
      // height,
      main_title,
      main_title_size,
      main_title_color,
      main_title_font,
      flowerWidth,
      color_name1,
      number_size,
      number_family,
      number_color,
      labelSelect,
      class_size,
      class_family,
      class_color,
      center_color,
      opacity,
      center_color1,
      center_size,
      center_family,
      flower_data,
      flower_center,
      show_node_label,
      show_number_label,
      show_center_label
    } = this.state;

    let box = document.querySelector("#flower-container");
    let width = box.clientWidth;
    let height = box.clientHeight;

    if (!flower_data.length) return;
    let svg = d3
      .select("#flower-container")
      .append("svg")
      .attr("id", "svg")
      .attr("width", "100%")
      .attr("height", "100%");

    svg
      .append("g")
      .attr("class", "t-title-flower")
      .append("text")
      .attr("text-anchor", "middle");

    let g = svg
      .append("g")
      .attr("class", "g-flower")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`); //g-flower位置

    this.flowerUpdate();

    //
    // 圆心和圆心文字
    svg
      .append("g")
      .attr("class", "circle")
      .attr("transform", `translate(${width / 2}, ${height / 2 + 20})`)
      .append("circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38)) //小圆半径
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle")
      .append("text")
      .text(flower_center)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("visibility", labelSelect[2].checked ? "visible" : "hidden")
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("dy", 2);

    // this.mouseFn();
  };

  flowerUpdate = () => {
    let box = document.querySelector("#flower-container");
    let width = box.clientWidth;
    let height = box.clientHeight;
    let {
      // width,
      // height,
      main_title,
      main_title_size,
      main_title_color,
      main_title_font,
      flowerWidth,
      flowerLength,
      color_name1,
      number_size,
      number_family,
      number_color,
      labelSelect,
      class_size,
      class_family,
      class_color,
      center_color,
      opacity,
      center_color1,
      center_size,
      center_family,
      flower_data,
      flower_center,
      show_node_label,
      show_number_label,
      show_center_label
    } = this.state;
    if (!flower_data.length) return;

    d3.select(".g-flower").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );

    d3.select(".t-title-flower text")
      .text(main_title)
      .attr(
        "transform",
        `translate(${width / 2}, ${
          parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
        })`
      )
      .attr("font-size", main_title_size)
      .attr("fill", main_title_color)
      .attr("font-family", main_title_font);

    // 花瓣   g-subflower花瓣以及标签的容器
    let update = d3
      .select(".g-flower")
      .selectAll(".g-subflower")
      .data(flower_data)
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    let enter = update.enter();
    let exit = update.exit();

    // 花瓣位置角度分配
    let entered = enter
      .append("g")
      .attr("class", "g-subflower")
      .attr("transform", (d, i) => {
        return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
          width / 13.5
        )}, 0)`;
      })
      .attr("index", (d, i) => i);

    //   g-ellipse-subflower 花瓣
    entered
      .append("ellipse")
      .attr("class", "g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      //   .attr("rx", flowerLength)
      .attr("ry", flowerWidth)
      .attr("fill", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", (d, i) => {
        return discreateColorSpecies[color_name1][
          i % discreateColorSpecies[color_name1].length
        ];
      })
      .attr("stroke-opacity", 0.4);

    //  花瓣里面 文字和文字动画
    entered
      .append("text")
      .attr("class", "g-textsample-subflower")
      .text((d, i) => {
        return flower_data[i].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", show_number_label ? "visible" : "hidden")
      .attr("dy", 2);

    //  花瓣外  标签文字和文字动画
    entered
      .append("text")
      .attr("class", "g-textgroup-subflower")
      .text((d, i) => {
        return flower_data[i].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", show_node_label ? "visible" : "hidden")
      .attr("text-anchor", (d, i) => {
        let deg = (360 * i) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    // 更新
    update
      .selectAll(".g-ellipse-subflower")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("rx", parseInt(width / 10))
      //   .attr("rx", flowerLength)
      .attr("ry", flowerWidth)
      .attr("fill", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("fill-opacity", 0.5)
      .attr("stroke", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return discreateColorSpecies[
          color_name1
        ][index % discreateColorSpecies[color_name1].length];
      })
      .attr("stroke-opacity", 0.4);

    update
      .selectAll(".g-textsample-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].value;
      })
      .attr("font-size", number_size)
      .attr("font-family", number_family)
      .attr("fill", number_color)
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "start" : "end";
      })
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 12)
          : parseInt(width / 12);
      })
      .attr("visibility", show_number_label ? "visible" : "hidden")
      .attr("dy", 2);

    update
      .selectAll(".g-textgroup-subflower")
      .text(function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        return flower_data[index].sample;
      })
      .attr("font-size", class_size)
      .attr("font-family", class_family)
      .attr("fill", class_color)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("transform", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
      })
      .attr("dy", 2)
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("dx", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270
          ? -parseInt(width / 9)
          : parseInt(width / 9);
      })
      .attr("visibility", show_node_label ? "visible" : "hidden")
      .attr("text-anchor", function (d, i) {
        let index = d3.select(this.parentNode).attr("index");
        let deg = (360 * index) / flower_data.length;
        return deg > 90 && deg <= 270 ? "end" : "start";
      });

    exit.remove();

    d3.select(".circle").attr(
      "transform",
      `translate(${width / 2}, ${height / 2 + 20})`
    );
    d3.select(".circle circle")
      .transition()
      .duration(1000)
      .ease(d3.easeLinear)
      .attr("r", Math.ceil(width / 38))
      .attr("fill", center_color)
      .attr("fill-opacity", opacity)
      .attr("stroke", center_color)
      .attr("visibility", show_center_label ? "visible" : "hidden")
      .attr("stroke-opacity", 0.8);

    d3.select(".circle text")
      .text(flower_center)
      .transition()
      .duration(300)
      .ease(d3.easeLinear)
      .attr("font-size", center_size)
      .attr("font-family", center_family)
      .attr("fill", center_color1)
      .attr("text-anchor", "middle")
      .attr("dominant-baseline", "middle")
      .attr("visibility", show_center_label ? "visible" : "hidden")
      .attr("dy", 3);

    // -------------------------------------------------------
    // d3.select(".g-flower").attr(
    //   "transform",
    //   `translate(${width / 2}, ${height / 2 + 20})`
    // );

    // d3.select(".t-title-flower text")
    //   .text(main_title)
    //   .attr(
    //     "transform",
    //     `translate(${width / 2}, ${
    //       parseInt(width / 9) - 60 > 20 ? parseInt(width / 9) - 60 : 20
    //     })`
    //   )
    //   .attr("font-size", main_title_size)
    //   .attr("fill", main_title_color)
    //   .attr("font-family", main_title_font);

    // let update = d3
    //   .select(".g-flower")
    //   .selectAll(".g-subflower")
    //   .data(flower_data)
    //   .attr("transform", (d, i) => {
    //     return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
    //       width / 13.5
    //     )}, 0)`;
    //   })
    //   .attr("index", (d, i) => i);

    // let enter = update.enter();
    // let exit = update.exit();

    // update
    //   .selectAll(".g-ellipse-subflower")
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("rx", parseInt(width / 10))
    //   .attr("ry", flowerWidth)
    //   .attr("fill", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     return discreateColorSpecies[
    //       color_name1
    //     ][index % discreateColorSpecies[color_name1].length];
    //   })
    //   .attr("fill-opacity", 0.5)
    //   .attr("stroke", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     return discreateColorSpecies[
    //       color_name1
    //     ][index % discreateColorSpecies[color_name1].length];
    //   })
    //   .attr("stroke-opacity", 0.4);

    // update
    //   .selectAll(".g-textsample-subflower")
    //   .text(function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     return flower_data[index].value;
    //   })
    //   .attr("font-size", number_size)
    //   .attr("font-family", number_family)
    //   .attr("fill", number_color)
    //   .attr("text-anchor", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return deg > 90 && deg <= 270 ? "start" : "end";
    //   })
    //   .attr("dominant-baseline", "middle")
    //   .attr("transform", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
    //   })
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("dx", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return deg > 90 && deg <= 270
    //       ? -parseInt(width / 12)
    //       : parseInt(width / 12);
    //   })
    //   .attr("visibility", show_number_label ? "visible" : "hidden")
    //   .attr("dy", 2);

    // update
    //   .selectAll(".g-textgroup-subflower")
    //   .text(function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     return flower_data[index].sample;
    //   })
    //   .attr("font-size", class_size)
    //   .attr("font-family", class_family)
    //   .attr("fill", class_color)
    //   .attr("text-anchor", "middle")
    //   .attr("dominant-baseline", "middle")
    //   .attr("transform", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
    //   })
    //   .attr("dy", 2)
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("dx", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return deg > 90 && deg <= 270
    //       ? -parseInt(width / 9)
    //       : parseInt(width / 9);
    //   })
    //   .attr("visibility", show_node_label ? "visible" : "hidden")
    //   .attr("text-anchor", function (d, i) {
    //     let index = d3.select(this.parentNode).attr("index");
    //     let deg = (360 * index) / flower_data.length;
    //     return deg > 90 && deg <= 270 ? "end" : "start";
    //   });

    // let entered = enter
    //   .append("g")
    //   .attr("class", "g-subflower")
    //   .attr("transform", (d, i) => {
    //     return `rotate(${(360 * i) / flower_data.length}) translate(${parseInt(
    //       width / 13.5
    //     )}, 0)`;
    //   })
    //   .attr("index", (d, i) => i);

    // entered
    //   .append("ellipse")
    //   .attr("class", "g-ellipse-subflower")
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("rx", parseInt(width / 10))
    //   .attr("ry", flowerWidth)
    //   .attr("fill", (d, i) => {
    //     return discreateColorSpecies[color_name1][
    //       i % discreateColorSpecies[color_name1].length
    //     ];
    //   })
    //   .attr("fill-opacity", 0.5)
    //   .attr("stroke", (d, i) => {
    //     return discreateColorSpecies[color_name1][
    //       i % discreateColorSpecies[color_name1].length
    //     ];
    //   })
    //   .attr("stroke-opacity", 0.4);

    // entered
    //   .append("text")
    //   .attr("class", "g-textsample-subflower")
    //   .text((d, i) => {
    //     return flower_data[i].value;
    //   })
    //   .attr("font-size", number_size)
    //   .attr("font-family", number_family)
    //   .attr("fill", number_color)
    //   .attr("text-anchor", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return deg > 90 && deg <= 270 ? "start" : "end";
    //   })
    //   .attr("dominant-baseline", "middle")
    //   .attr("transform", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
    //   })
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("dx", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return deg > 90 && deg <= 270
    //       ? -parseInt(width / 12)
    //       : parseInt(width / 12);
    //   })
    //   .attr("visibility", show_number_label ? "visible" : "hidden")
    //   .attr("dy", 2);
    // entered
    //   .append("text")
    //   .attr("class", "g-textgroup-subflower")
    //   .text((d, i) => {
    //     return flower_data[i].sample;
    //   })
    //   .attr("font-size", class_size)
    //   .attr("font-family", class_family)
    //   .attr("fill", class_color)
    //   .attr("text-anchor", "middle")
    //   .attr("dominant-baseline", "middle")
    //   .attr("transform", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return `rotate(${deg > 90 && deg <= 270 ? 180 : 0})`;
    //   })
    //   .attr("dy", 2)
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("dx", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return deg > 90 && deg <= 270
    //       ? -parseInt(width / 9)
    //       : parseInt(width / 9);
    //   })
    //   .attr("visibility", show_node_label ? "visible" : "hidden")
    //   .attr("text-anchor", (d, i) => {
    //     let deg = (360 * i) / flower_data.length;
    //     return deg > 90 && deg <= 270 ? "end" : "start";
    //   });

    // exit.remove();

    // d3.select(".circle").attr(
    //   "transform",
    //   `translate(${width / 2}, ${height / 2 + 20})`
    // );
    // d3.select(".circle circle")
    //   .transition()
    //   .duration(1000)
    //   .ease(d3.easeLinear)
    //   .attr("r", Math.ceil(width / 38))
    //   .attr("fill", center_color)
    //   .attr("fill-opacity", opacity)
    //   .attr("stroke", center_color)
    //   .attr("visibility", show_center_label ? "visible" : "hidden")
    //   .attr("stroke-opacity", 0.8);

    // d3.select(".circle text")
    //   .text(flower_center)
    //   .transition()
    //   .duration(300)
    //   .ease(d3.easeLinear)
    //   .attr("font-size", center_size)
    //   .attr("font-family", center_family)
    //   .attr("fill", center_color1)
    //   .attr("text-anchor", "middle")
    //   .attr("dominant-baseline", "middle")
    //   .attr("visibility", show_center_label ? "visible" : "hidden")
    //   .attr("dy", 3);
    // this.mouseFn();

    // this.updateFn();
  };

  mouseFn = () => {};

  sliderChange = (value) => {
    let { flower_data } = this.state;
    this.setState(
      {
        opacity: value
      },
      () => {
        this.flowerUpdate();
      }
    );
  };
  // 下载
  downloadButton = (value) => {
    const svg = document.querySelector("#plot-variwide svg");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "VariWidthBarplot",
      type: value,
      size: [svg.clientWidth, svg.clientHeight]
    }).then((res) => {
      window.location.href = res.data.file_url;
    });
  };

  // 右侧图表数据、图表调整
  tabFn = (index) => {
    this.setState({
      tab: index
    });
  };

  // 上传文件回调
  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        dataSource: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  // 图表展开折叠
  collapseChange = (key) => {
    this.setState({
      activeKey: key
    });

    collapseChangeArr.forEach((item) => {
      if (key.includes(item.type)) {
        this.setState({}, () => {
          this.bindColpickMethods(item.id, item.type, item.classColor);
        });
      }
    });
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (this.state.loading) {
          message.warning("正在加载中，请稍后再试！");
          return;
        }

        this.setState(
          {
            [name]: "#" + hex
          },
          () => {
            this.flowerUpdate();
          }
        );
        $(el).colpickHide();
      }
    });
  };

  storageSetItem = () => {
    sessionStorage.setItem("VariWidthBarplot", JSON.stringify(this.state));
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { checkedArr } = this.state;
    checkedArr[index].checked = value;
    this.setState(
      {
        checkedArr,
        add_grid: checkedArr[0].checked,
        numberVisible: checkedArr[1].checked
      },
      () => {
        this.flowerUpdate();
      }
    );
  };

  // 选择类
  selectChange = (value, name, type) => {
    if (name === "subtitleSet") {
    }
    this.setState(
      {
        [name]: value
      },
      () => {
        this.flowerUpdate();
      }
    );
  };

  // 输入框
  inputChange = (value, name) => {
    this.setState({
      [name]: value,
      update: true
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

  // 窗口变化
  resizeFn = () => {
    this.setState({
      update: true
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

  // 保存参数
  saveArg = () => {
    const {
      tab,
      loading,
      plot_file_path,
      submitState,
      updateState,
      columns,
      dataSource,
      project_id,
      updateTxt,
      activeKey,
      plot_data,
      barData,

      ...other
    } = this.state;
    return other;
  };

  render() {
    const {
      tab,
      updateState,
      plot_file_path,
      submitState,
      dataSource,
      columns,
      activeKey,

      color_name1,
      flowerWidth,
      center_color,
      opacity,

      main_title_color,
      main_title_font,
      main_title_size,
      main_title,

      class_size,
      class_family,
      class_color,

      number_size,
      number_family,
      number_color,

      center_size,
      center_family,
      center_color1,

      show_node_label,
      show_number_label,
      show_center_label
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              helpBool={true}
              resultBool={false}
              downloadState={true}
              downloadButton={this.downloadButton}
            />
            <div
              id="flower-container"
              style={{
                position: "relative",
                height: "calc(100% - 118px)",
                margin: 30
              }}
            ></div>
          </div>
          <div className="plot-content-item2">
            {/* 表头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 文件上传 */}
            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={dataSource}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentContainer tab={tab}>
              <Collapse
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
                onChange={(key) => this.collapseChange(key)}
                activeKey={activeKey}
              >
                <Panel
                  className="header-new-location-set"
                  key="chartSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="图表设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <SelectIconColumnStyle
                    value={color_name1}
                    labelName="图表颜色"
                    colorsArr={discreateColorIconSpecies}
                    selectChartChange={(value) =>
                      this.selectChange(value, "color_name1")
                    }
                    selectBoxStyle={{
                      marginTop: 0,
                      paddingLeft: 6,
                      marginBottom: 25
                    }}
                    selectStyle={{
                      width: 210,
                      marginLeft: 16
                    }}
                    labelNameStyle={{
                      marginRight: 20
                    }}
                  />
                  <SelectBgComponent
                    labelName="花瓣宽度"
                    selectArr={flowerPetalArr}
                    value={flowerWidth}
                    selectChange={(value) =>
                      this.selectChange(value, "flowerWidth")
                    }
                  />
                  <CustomColorComponent
                    colorBg={center_color}
                    labelName="中心颜色"
                    colorClass="chartSet-flower-center-color"
                    customColorStyle={{
                      marginTop: 25,
                      paddingLeft: 6,
                      marginBottom: 25
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                  <SliderIconComponent
                    labelName="填充透明度"
                    value={opacity}
                    min={0}
                    max={1}
                    step={0.01}
                    onChange={this.sliderChange}
                    labelNameStyle={{
                      paddingLeft: 6
                    }}
                    sliderboxStyle={{
                      marginBottom: 10
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="subtitleSet"
                  forceRender={true}
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={updateState}
                    />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      color: "rgba(0, 0, 0, 0.6)",
                      marginBottom: 18,
                      marginLeft: 5
                    }}
                  >
                    文本样式
                  </div>
                  <InputAddonComponent
                    labelName="标题"
                    value={main_title}
                    inputAddonStyle={{
                      paddingLeft: 5,
                      marginTop: 5,
                      marginBottom: 24
                    }}
                    inputStyle={{
                      width: 210,
                      marginLeft: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86
                    }}
                    placeholder="请输入标题"
                    onChange={(e) =>
                      this.inputChange(e.target.value, "main_title")
                    }
                  />

                  <FontSizeComponent
                    labeltitle="字体"
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    familyArr={font_list}
                    sizeArr={fontSizeStaticArr}
                    selectChange={(value, type) => {
                      let font =
                        type === "size" ? "main_title_size" : "main_title_font";
                      this.selectChange(value, font, "subjectSet");
                    }}
                    fontStyle={{
                      paddingLeft: 0,
                      marginTop: 20
                    }}
                    labelNameOtherStyle={{
                      paddingLeft: 10,
                      paddingTop: 4,
                      display: "block",
                      width: 70,
                      marginRight: 10,
                      marginLeft: -5
                    }}
                    selectFontStyle={{
                      marginLeft: 20,
                      width: 135,
                      marginRight: 10,
                      marginBottom: 0
                    }}
                    selectSizeStyle={{
                      width: 65
                    }}
                  />
                  <CustomColorComponent
                    colorBg={main_title_color}
                    labelName="颜色"
                    colorClass="chartSet-main-title-color"
                    customColorStyle={{
                      marginTop: 20,
                      paddingLeft: 5,
                      marginBottom: 5
                    }}
                    labelNameStyle={{
                      display: "block",
                      width: 86,
                      marginRight: 0
                    }}
                    customTemplatStyle={{
                      width: 210,
                      marginLeft: 6,
                      background: "#fff"
                    }}
                  />
                </Panel>
                <Panel
                  className="header-new-location-set"
                  key="labelSet"
                  forceRender={true}
                  header={
                    <TooltipComponent content="标签设置" status={updateState} />
                  }
                  //   disabled={storageFn("token") && updateState ? false : true}
                  style={{
                    paddingTop: 0
                  }}
                >
                  <SingleCheckbox
                    labelName="显示类别设置"
                    checkedName="显示"
                    checked={show_node_label}
                    labelNameStyle={{
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginTop: 10,
                      marginBottom: 15
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_node_label")
                    }
                  />
                  <div
                    style={{
                      borderBottom: "1px solid rgba(0,0,0,0.1)"
                    }}
                    className={`${
                      show_node_label ? "duffvenn-label-border" : " hide"
                    }`}
                  >
                    <FontSizeComponent
                      labeltitle="字体"
                      sizeValue={class_size}
                      familyValue={class_family}
                      familyArr={font_list}
                      sizeArr={fontSizeStaticArr}
                      selectChange={(value, type) => {
                        let font =
                          type === "size" ? "class_size" : "class_family";
                        this.selectChange(value, font, "labelSet");
                      }}
                      fontStyle={{
                        paddingLeft: 0,
                        marginTop: 20
                      }}
                      labelNameOtherStyle={{
                        paddingLeft: 10,
                        paddingTop: 4,
                        display: "block",
                        width: 70,
                        marginRight: 10,
                        marginLeft: -5
                      }}
                      selectFontStyle={{
                        marginLeft: 20,
                        width: 135,
                        marginRight: 10,
                        marginBottom: 0
                      }}
                      selectSizeStyle={{
                        width: 65
                      }}
                    />
                    <CustomColorComponent
                      colorBg={class_color}
                      labelName="颜色"
                      colorClass="chartSet-labelSet-class-color"
                      customColorStyle={{
                        marginTop: 20,
                        paddingLeft: 0,
                        marginBottom: 20
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 5,
                        padding: 5
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff"
                      }}
                    />
                  </div>
                  <SingleCheckbox
                    labelName="显示数值标签"
                    checkedName="显示"
                    checked={show_number_label}
                    labelNameStyle={{
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginTop: 20,
                      marginBottom: 15
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_number_label")
                    }
                  />
                  <div
                    style={{
                      borderBottom: "1px solid rgba(0,0,0,0.1)"
                    }}
                    className={`${show_number_label ? "" : " hide"}`}
                  >
                    <FontSizeComponent
                      labeltitle="字体"
                      sizeValue={number_size}
                      familyValue={number_family}
                      familyArr={font_list}
                      sizeArr={fontSizeStaticArr}
                      selectChange={(value, type) => {
                        let font =
                          type === "size" ? "number_size" : "number_family";
                        this.selectChange(value, font, "labelSet");
                      }}
                      fontStyle={{
                        paddingLeft: 0,
                        marginTop: 20
                      }}
                      labelNameOtherStyle={{
                        paddingLeft: 10,
                        paddingTop: 4,
                        display: "block",
                        width: 70,
                        marginRight: 10,
                        marginLeft: -5
                      }}
                      selectFontStyle={{
                        marginLeft: 20,
                        width: 135,
                        marginRight: 10,
                        marginBottom: 0
                      }}
                      selectSizeStyle={{
                        width: 65
                      }}
                    />
                    <CustomColorComponent
                      colorBg={number_color}
                      labelName="颜色"
                      colorClass="chartSet-label-number-color"
                      customColorStyle={{
                        marginTop: 20,
                        paddingLeft: 0,
                        marginBottom: 20
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 5,
                        padding: 5
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff"
                      }}
                    />
                  </div>
                  <SingleCheckbox
                    labelName="显示中心标签"
                    checkedName="显示"
                    checked={show_center_label}
                    labelNameStyle={{
                      marginRight: 20
                    }}
                    singleBoxStyle={{
                      marginTop: 20,
                      marginBottom: 15
                    }}
                    checkedChange={(e) =>
                      this.selectChange(e.target.checked, "show_center_label")
                    }
                  />
                  <div className={`${show_center_label ? "" : " hide"}`}>
                    <FontSizeComponent
                      labeltitle="字体"
                      sizeValue={center_size}
                      familyValue={center_family}
                      familyArr={font_list}
                      sizeArr={fontSizeStaticArr}
                      selectChange={(value, type) => {
                        let font =
                          type === "size" ? "center_size" : "center_family";
                        this.selectChange(value, font, "labelSet");
                      }}
                      fontStyle={{
                        paddingLeft: 0,
                        marginTop: 20
                      }}
                      labelNameOtherStyle={{
                        paddingLeft: 10,
                        paddingTop: 4,
                        display: "block",
                        width: 70,
                        marginRight: 10,
                        marginLeft: -5
                      }}
                      selectFontStyle={{
                        marginLeft: 20,
                        width: 135,
                        marginRight: 10,
                        marginBottom: 0
                      }}
                      selectSizeStyle={{
                        width: 65
                      }}
                    />
                    <CustomColorComponent
                      colorBg={center_color1}
                      labelName="颜色"
                      colorClass="chartSet-label-center-color1"
                      customColorStyle={{
                        marginTop: 20,
                        paddingLeft: 0,
                        marginBottom: 20
                      }}
                      labelNameStyle={{
                        display: "block",
                        width: 86,
                        marginRight: 5,
                        padding: 5
                      }}
                      customTemplatStyle={{
                        width: 210,
                        marginLeft: 6,
                        background: "#fff"
                      }}
                    />
                  </div>
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
