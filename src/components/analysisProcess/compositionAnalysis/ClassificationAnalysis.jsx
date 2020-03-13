import React, { Component } from "react";
import * as d3 from "d3";
import { dataConversion } from "../../../utils/tableMethods";
import "../../../style/InteStripBarplot";
import { Tabs, Icon, Collapse, message, Spin } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod,
  pollMethods
} from "../../../utils/tableMethods";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import {
  SelectAnalysisComponent,
  RadioAnalysisComponent,
  SelectComponent,
  CheckboxComponent,
  RadioComponent
} from "../../common/analysisCommon/FormComponent";
import { classificationAnalysis_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import $ from "jquery";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

const barWidthArr = ["0.5", "0.8", "1", "1.2"];

const coloArr = [
  {
    name: "NPG",
    value: "first_color",
    icon: "icon-colour"
  },
  {
    name: "NEJM",
    value: "second_color",
    icon: "icon-colour"
  },
  {
    name: "JAMA",
    value: "third_color",
    icon: "icon-colour"
  },
  {
    name: "Lancet",
    value: "fourth_color",
    icon: "icon-colour"
  },
  {
    name: "AAAS",
    value: "fifth_color",
    icon: "icon-colour"
  },
  {
    name: "D3-1-1",
    value: "sixth_color",
    icon: "icon-colour"
  },
  {
    name: "D3-3-1",
    value: "seventh_color",
    icon: "icon-colour"
  },
  {
    name: "report",
    value: "eighth_color",
    icon: "icon-colour"
  },
  {
    name: "DEF-2",
    value: "ninth_color",
    icon: "icon-colour"
  }
];

const valueArr = {
  first_color: [
    "#E64B35",
    "#4DBBD5",
    "#00A087",
    "#3C5488",
    "#F39B7F",
    "#8491B4",
    "#91D1C2",
    "#DC0000",
    "#7E6148",
    "#B09C85"
  ],
  second_color: [
    "#BC3C29",
    "#0072B5",
    "#E18727",
    "#20854E",
    "#7876B1",
    "#6F99AD",
    "#DC91FF",
    "#EE4C97"
  ],
  third_color: [
    "#374E55",
    "#DF8F44",
    "#00A1D5",
    "#B24745",
    "#79AF97",
    "#6A6599",
    "#80796B"
  ],
  fourth_color: [
    "#00468B",
    "#ED0000",
    "#42B540",
    "#0099B4",
    "#925E9F",
    "#FDAF91",
    "#AD002A",
    "#ADB6B6",
    "#1B1919"
  ],
  fifth_color: [
    "#3B4992",
    "#EE0000",
    "#008B45",
    "#631879",
    "#008280",
    "#BB0021",
    "#5F559B",
    "#A20056",
    "#808180",
    "#1B1919"
  ],
  sixth_color: [
    "#1F77B4",
    "#7F0EFF",
    "#2CA02C",
    "#D62728",
    "#9467BD",
    "#8C564B",
    "#E377C2",
    "#7F7F7F",
    "#BCBD22",
    "#17BECF",
    "#AEC7E8",
    "#BB78FF",
    "#98DF8A",
    "#9896FF",
    "#C5B0D5",
    "#C49C94",
    "#F7B6D2",
    "#C7C7C7",
    "#DBDB8D",
    "#9EDAE5"
  ],
  seventh_color: [
    "#3182BD",
    "#E6550D",
    "#31A354",
    "#756BB1",
    "#636363",
    "#6BAED6",
    "#FD8D3C",
    "#74C476",
    "#9E9AC8",
    "#969696",
    "#9ECAE1",
    "#FDAE6B",
    "#A1D99B",
    "#BCBDDC",
    "#BDBDBD",
    "#C6DBEF",
    "#FDD0A2",
    "#C7E9C0",
    "#DADAEB",
    "#D9D9D9"
  ],
  eighth_color: [
    "#BF5B17",
    "#F0027F",
    "#386CB0",
    "#FDC086",
    "#BEAED4",
    "#7FC97F",
    "#FB8072",
    "#666666",
    "#B5B1B1"
  ],
  ninth_color: [
    "#FF6600",
    "#FFFF66",
    "#009966",
    "#FF6666",
    "#666600",
    "#CCFFCC",
    "#669933",
    "#339966"
  ]
};
/*



*/

const show_data = [
  ["Sample", "Phylum", "Class", "Order", "Family", "Genus", "Species"],
  ["A01", "137", "210", "446", "510", "275", "82"],
  ["A02", "155", "214", "360", "345", "176", "41"],
  ["A03", "66", "124", "256", "302", "165", "51"],
  ["A04", "82", "140", "237", "301", "161", "53"],
  ["A05", "167", "228", "461", "478", "245", "51"],
  ["A06", "123", "220", "462", "472", "222", "67"],
  ["B01", "138", "175", "249", "283", "135", "33"],
  ["B02", "103", "106", "175", "216", "113", "24"],
  ["B03", "126", "114", "197", "229", "124", "41"],
  ["B04", "231", "234", "344", "444", "204", "48"],
  ["B05", "182", "249", "396", "449", "189", "43"],
  ["B06", "134", "195", "281", "306", "158", "39"],
  ["C01", "137", "331", "453", "374", "204", "51"],
  ["C02", "98", "237", "315", "231", "156", "30"],
  ["C03", "126", "264", "362", "254", "138", "35"],
  ["C04", "184", "357", "533", "441", "212", "57"],
  ["C05", "224", "452", "427", "410", "231", "55"],
  ["C06", "92", "215", "345", "220", "151", "32"],
  ["D01", "296", "607", "715", "793", "431", "129"],
  ["D02", "232", "557", "734", "793", "492", "95"],
  ["D03", "166", "474", "562", "696", "393", "83"],
  ["D04", "214", "498", "629", "664", "332", "89"],
  ["D05", "306", "635", "748", "814", "457", "126"],
  ["D06", "298", "639", "677", "761", "452", "103"]
];

const polt_data = [
  [
    137.0,
    155.0,
    66.0,
    82.0,
    167.0,
    123.0,
    138.0,
    103.0,
    126.0,
    231.0,
    182.0,
    134.0,
    137.0,
    98.0,
    126.0,
    184.0,
    224.0,
    92.0,
    296.0,
    232.0,
    166.0,
    214.0,
    306.0,
    298.0
  ],
  [
    210.0,
    214.0,
    124.0,
    140.0,
    228.0,
    220.0,
    175.0,
    106.0,
    114.0,
    234.0,
    249.0,
    195.0,
    331.0,
    237.0,
    264.0,
    357.0,
    452.0,
    215.0,
    607.0,
    557.0,
    474.0,
    498.0,
    635.0,
    639.0
  ],
  [
    446.0,
    360.0,
    256.0,
    237.0,
    461.0,
    462.0,
    249.0,
    175.0,
    197.0,
    344.0,
    396.0,
    281.0,
    453.0,
    315.0,
    362.0,
    533.0,
    427.0,
    345.0,
    715.0,
    734.0,
    562.0,
    629.0,
    748.0,
    677.0
  ],
  [
    510.0,
    345.0,
    302.0,
    301.0,
    478.0,
    472.0,
    283.0,
    216.0,
    229.0,
    444.0,
    449.0,
    306.0,
    374.0,
    231.0,
    254.0,
    441.0,
    410.0,
    220.0,
    793.0,
    793.0,
    696.0,
    664.0,
    814.0,
    761.0
  ],
  [
    275.0,
    176.0,
    165.0,
    161.0,
    245.0,
    222.0,
    135.0,
    113.0,
    124.0,
    204.0,
    189.0,
    158.0,
    204.0,
    156.0,
    138.0,
    212.0,
    231.0,
    151.0,
    431.0,
    492.0,
    393.0,
    332.0,
    457.0,
    452.0
  ],
  [
    82.0,
    41.0,
    51.0,
    53.0,
    51.0,
    67.0,
    33.0,
    24.0,
    41.0,
    48.0,
    43.0,
    39.0,
    51.0,
    30.0,
    35.0,
    57.0,
    55.0,
    32.0,
    129.0,
    95.0,
    83.0,
    89.0,
    126.0,
    103.0
  ]
];

const columns_chart = [
  "A01",
  "A02",
  "A03",
  "A04",
  "A05",
  "A06",
  "B01",
  "B02",
  "B03",
  "B04",
  "B05",
  "B06",
  "C01",
  "C02",
  "C03",
  "C04",
  "C05",
  "C06",
  "D01",
  "D02",
  "D03",
  "D04",
  "D05",
  "D06"
];
const samples = ["Phylum", "Class", "Order", "Family", "Genus", "Species"];
const eventsArr = ["Phylum", "Class", "Order", "Family", "Genus", "Species"];

const dataSource_chart = dataConversion(show_data, polt_data);

class ClassificationAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      qzv_down_url: "",

      project_id:
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id,

      /*
      
      
      
      */
      radioValue: true,
      groupLevel: "grouped",
      classificationLevel: "phylum",
      downloadOptions: [],
      classificationLevelOption: [
        { name: "phylum", value: "phylum" },
        { name: "class", value: "class" },
        { name: "order", value: "order" },
        { name: "family", value: "family" },
        { name: "genus", value: "genus" }
      ],
      topData: "",

      /*
      
      
      */

      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],

      loading: false,

      chartSet: {
        color_name: "first_color",
        style: true,
        bar_width: "0.8",
        legend_pos: "right"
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
      treat: "",

      /*
      
      
      
      
      */

      width: 0,
      height: 0,
      margin: {
        top: 50,
        right: 90,
        bottom: 50,
        left: 70
      },
      dataSource_chart: dataSource_chart,
      columns_chart: columns_chart,
      samples: samples,
      eventsArr: eventsArr
    };
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    const resize_node = document.getElementById("left-process-content");
    const { clientWidth, clientHeight } = resize_node;
    this.setState(
      {
        width: clientWidth * 0.9,
        height: clientHeight * 0.9
      },
      () => {
        this.drawChart();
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
            height: clientHeight * 0.9,
            eventsArr: [...this.state.samples]
          },
          () => {
            this.drawChart();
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

  radioChange = value => {
    this.state.radioValue = value;
  };

  selectChange = (name, value) => {
    this.state[name] = value;
  };

  inputChange = e => {
    this.setState({
      topData: e.target.value
    });
  };

  selectChartChange = (value, obj_name, name) => {
    const chartSet = this.state.chartSet;
    const xAxisSet = this.state.xAxisSet;

    if (obj_name === "chartSet") {
      chartSet[name] = value;
      if (name === "color_name") {
        this.drawChart();
      }
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      if (name === "x_text_rotate") {
        this.rotateMethods(this.state.params_other, value);
      }
    }
  };

  checkboxChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["style"] = value;
    this.setState({
      chartSet: chartSet
    });
    if (value) {
      this.addTrendline(this.state.params_obj, true);
    } else {
      this.addTrendline({}, false);
    }
  };

  inputChartChange = (value, obj_name, name) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      themeSet[name] = value;
      d3.selectAll(".main-title-text").text(value);
    } else if (obj_name === "xAxisSet") {
      xAxisSet[name] = value;
      d3.selectAll(".x-title-text").text(value);
    } else {
      yAxisSet[name] = value;
      d3.selectAll(".y-title-text").text(value);
    }
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const themeSet = this.state.themeSet;
    const xAxisSet = this.state.xAxisSet;
    const yAxisSet = this.state.yAxisSet;

    if (obj_name === "themeSet") {
      let mainTitleText = d3.selectAll(".main-title-text");
      if (type === "font") {
        themeSet["main_title_font"] = value;
        mainTitleText.attr("font-family", value);
      } else {
        themeSet["main_title_size"] = value;
        mainTitleText.attr("font-size", value);
      }
    } else if (obj_name === "xAxisSet") {
      if (style === "title") {
        let xTitleText = d3.selectAll(".x-title-text");
        if (type === "font") {
          xAxisSet["x_title_font"] = value;
          xTitleText.attr("font-family", value);
        } else {
          xAxisSet[".x_title_size"] = value;
          xTitleText.attr("font-size", value);
        }
      } else {
        let xaxisContainer = d3.selectAll(".xaxis-container");
        if (type === "font") {
          xAxisSet["x_text_font"] = value;
          xaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          xAxisSet["x_text_size"] = value;
          xaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    } else {
      if (style === "title") {
        let yTitleText = d3.selectAll(".y-title-text");
        if (type === "font") {
          yAxisSet["y_title_font"] = value;
          yTitleText.attr("font-family", value);
        } else {
          yAxisSet["y_title_size"] = value;
          yTitleText.attr("font-size", value);
        }
      } else {
        let yaxisContainer = d3.selectAll(".yaxis-container");
        if (type === "font") {
          yAxisSet["y_text_font"] = value;
          yaxisContainer.selectAll("text").attr("font-family", value);
        } else {
          yAxisSet["y_text_size"] = value;
          yaxisContainer.selectAll("text").attr("font-size", value);
        }
      }
    }
  };

  radioChartChange = value => {
    const chartSet = this.state.chartSet;
    chartSet["legend_pos"] = value;
    if (value === "bottom") {
      this.state.margin.bottom = 110;
    } else {
      this.state.margin.bottom = 50;
    }
    this.setState(
      {
        chartSet: chartSet,
        eventsArr: [...this.state.samples]
      },
      () => {
        this.drawChart(true);
      }
    );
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
          d3.selectAll(".main-title-text").attr("fill", `#${hex}`);
        } else if (obj_name === "xAxisSet") {
          xAxisSet[name] = `#${hex}`;
          if (name === "x_title_color") {
            d3.selectAll(".x-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".xaxis-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
          }
        } else {
          yAxisSet[name] = `#${hex}`;
          if (name === "y_title_color") {
            d3.selectAll(".y-title-text").attr("fill", `#${hex}`);
          } else {
            d3.selectAll(".yaxis-container")
              .selectAll("text")
              .attr("fill", `#${hex}`);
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
    window.removeEventListener("resize", this.resizeChange);
  }

  /*





*/

  drawChart = isTransition => {
    const {
      height,
      width,
      margin,
      columns_chart,
      dataSource_chart,
      samples,
      eventsArr,
      chartSet,
      themeSet,
      yAxisSet,
      xAxisSet
    } = this.state;

    const color = d3
      .scaleLinear()
      .domain([0, samples.length - 1])
      .range(valueArr[chartSet.color_name]);

    const eventsArrReverse = eventsArr.reverse();

    d3.select(".bar-container")
      .select("svg")
      .remove();

    const svg = d3
      .select(".bar-container")
      .append("svg")
      .attr("id", "svg")
      .attr("height", height)
      .attr("width", width);

    const x = d3
      .scaleBand()
      .domain(columns_chart)
      .rangeRound([margin.left, width - margin.right])
      .padding(0.4);

    const y = d3
      .scaleLinear()
      .domain([0, 100])
      .rangeRound([height - margin.bottom, margin.top]);

    svg
      .append("g")
      .attr("class", "main-title-container")
      .append("text")
      .attr("class", "main-title-text")
      .attr("transform", `translate(${width / 2} 25)`)
      .attr("text-anchor", "middle")
      .text(themeSet.main_title)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("fill", themeSet.main_title_color);

    svg
      .append("g")
      .attr("class", "y-title-container")
      .append("text")
      .attr("class", "y-title-text")
      .attr(
        "transform",
        `translate(${margin.left / 2 - 10}, ${height / 2}) rotate(-90)`
      )
      .attr("text-anchor", "middle")
      .text(yAxisSet.y_title)
      .attr("font-size", yAxisSet.y_title_size)
      .attr("font-family", yAxisSet.y_title_font)
      .attr("fill", yAxisSet.y_title_color);

    svg
      .append("g")
      .attr("class", "x-title-container")
      .append("text")
      .attr("class", "x-title-text")
      .attr(
        "transform",
        `translate(${width / 2} ${height - margin.bottom / 2 + 20})`
      )
      .attr("text-anchor", "middle")
      .text(xAxisSet.x_title)
      .attr("font-size", xAxisSet.x_title_size)
      .attr("font-family", xAxisSet.x_title_font)
      .attr("fill", xAxisSet.x_title_color);

    const xLines_path = svg
      .append("g")
      .attr("class", "xaxis-container")
      .attr("transform", `translate(0, ${y(0)}  )`)
      .call(d3.axisBottom(x).tickSize(3));

    d3.select(".xaxis-container")
      .select("path")
      .attr("stroke", "#999999");

    d3.select(".xaxis-container")
      .selectAll("line")
      .attr("stroke-width", "0");

    const params_other = {
      xLines_path: xLines_path
    };

    this.setState({
      params_other: params_other
    });

    this.rotateMethods(params_other, xAxisSet.x_text_rotate);

    const yLines_path = svg
      .append("g")
      .attr("class", "yaxis-container")
      .attr("transform", "translate(" + margin.left + ",0)")
      .call(
        d3
          .axisLeft(y)
          .tickFormat(d => d + "%")
          .tickSize(3)
      );
    yLines_path
      .selectAll("text")
      .attr("fill", yAxisSet.y_text_color)
      .attr("font-size", yAxisSet.y_text_size)
      .attr("font-family", yAxisSet.y_text_font);
    yLines_path.select("path").attr("stroke", "#999999");
    yLines_path.select("line").attr("stroke", "#999999");

    const YSpotArr = [],
      colorArr = [],
      react_g = svg.append("g");

    for (let i = 0; i < columns_chart.length; i++) {
      let sum_backup = 0,
        sum = 0,
        sum2 = 0,
        index = i,
        sample = columns_chart[i];

      let react_g_other = react_g
        .selectAll(".rect")
        .data(dataSource_chart)
        .enter()
        .append("rect")
        .attr("x", () => {
          return x(sample);
        })
        .attr("width", x.bandwidth())
        .attr("y", () => {
          return y(0);
        })
        .attr("fill", (d, i) => {
          colorArr.push(color(i));
          return color(i);
        })
        .attr("class", (d, i) => {
          return `rect_${samples[i]}`;
        })
        .on("mouseover", (d, i) => {
          d3.select(".tool-tips")
            .style("visibility", "visible")
            .style("border-color", color(i))
            .select(".tips-title")
            .text(columns_chart[index]);
          d3.select(".color-circle").style("background", color(i));
          d3.select(".tips-name").text(samples[i] + ":");
          d3.select(".tips-value").text(d[index] + "%");
        })
        .on("mousemove", function() {
          const id = d3.select(this).attr("id");
          let left_num = id.split("@@")[0],
            top_num = id.split("@@")[1];
          d3.select(".tool-tips")
            .style("top", top_num + "px")
            .style("left", `${parseFloat(left_num) + x.bandwidth()}px`);
        })
        .on("mouseout", () => {
          d3.select(".tool-tips").style("visibility", "hidden");
        });

      if (isTransition) {
        react_g_other
          .attr("y", d => {
            sum = sum + d[index];
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d[index];
            if (i === 0) {
              return y(0) - y(d[index]);
            } else {
              return y(sum2 - d[index]) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d[index];
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      } else {
        react_g_other
          .transition()
          .duration(800)
          .attr("y", d => {
            sum = sum + d[index];
            YSpotArr.push(y(sum));
            return y(sum);
          })
          .attr("height", (d, i) => {
            sum2 = sum2 + d[index];
            if (i === 0) {
              return y(0) - y(d[index]);
            } else {
              return y(sum2 - d[index]) - y(sum2);
            }
          })
          .attr("id", d => {
            sum_backup = sum_backup + d[index];
            return `${x(sample)}@@${y(sum_backup)}`;
          });
      }
    }

    let params_obj = {
      YSpotArr: YSpotArr,
      samples: samples,
      colorArr: colorArr,
      columns_chart: columns_chart,
      x: x,
      y: y,
      svg: svg,
      eventsArrReverse: eventsArrReverse
    };

    this.setState({
      params_obj: params_obj
    });

    //添加趋势线
    if (chartSet.style) {
      this.addTrendline(params_obj, true, isTransition);
    } else {
      this.addTrendline(params_obj, false, isTransition);
    }

    //以下是图例的生成
    svg.append("g").attr("class", "legend-container");
    this.legendMethods(chartSet.legend_pos);
  };

  legendMethods = legend_pos => {
    const { height, width, margin, samples, eventsArr, chartSet } = this.state;
    const color = d3
      .scaleLinear()
      .domain([0, samples.length - 1])
      .range(valueArr[chartSet.color_name]);

    let legend = d3.select(".legend-container");
    d3.select(".legend-container")
      .selectAll("g")
      .remove();

    if (legend_pos === "bottom") {
      d3.select(".legend-container").attr(
        "transform",
        `translate(${(width -
          margin.left -
          margin.right -
          60 * (samples.length - 2)) /
          2 -
          30},${height - margin.bottom / 2 + 40})`
      );

      for (let i = 0; i < samples.length; i++) {
        let legend_items = legend
          .append("g")
          .attr("class", "legend-times")
          .attr("id", samples[i])
          .style("cursor", "pointer")
          .on("mouseover", function() {
            const arr = [...samples],
              arr_backup = [...samples],
              id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function() {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.2);
            }
          });

        legend_items
          .append("rect")
          .attr("y", 0)
          .attr("x", 12 * i + 60 * i)
          .attr("width", 12)
          .attr("height", 12)
          .attr("fill", color(i));

        legend_items
          .append("text")
          .text("test")
          .attr("y", 10)
          .attr("x", 12 * i + 60 * i + 15)
          .text(samples[i])
          .attr("fill", "#000000");
      }
    } else {
      d3.select(".legend-container").attr(
        "transform",
        `translate(${width - margin.right / 2 - 40},${(height -
          margin.bottom -
          (samples.length - 2) * 12) /
          2})`
      );
      for (let i = 0; i < eventsArr.length; i++) {
        let legend_items = legend
          .append("g")
          .attr("class", "legend-items")
          .attr("id", eventsArr[i])
          .style("cursor", "pointer")
          .on("mouseover", function() {
            const arr = [...samples],
              arr_backup = [...samples],
              id = d3.select(this).attr("id");
            arr.splice(arr.indexOf(id), 1);
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 0);
            }
            for (let item of arr_backup) {
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0);
            }
          })
          .on("mouseout", function() {
            const arr = [...samples];
            for (let item of arr) {
              d3.selectAll(`.rect_${item}`)
                .transition()
                .duration(1000)
                .style("opacity", 1);
              d3.selectAll(`.path_${item}`)
                .transition()
                .duration(1000)
                .attr("fill-opacity", 0.2);
            }
          });
        legend_items
          .append("rect")
          .attr("x", 0)
          .attr("y", 12 * i + 10 * i)
          .attr("width", 12)
          .attr("height", 12)
          .attr("fill", color(eventsArr.length - 1 - i));
        legend_items
          .append("text")
          .text("test")
          .attr("x", 20)
          .attr("y", 12 * i + 10 * i + 10)
          .text(eventsArr[i])
          .attr("fill", "#000000");
      }
    }
  };

  group = (array, subGroupLength) => {
    let index = 0,
      newArray = [];
    while (index < array.length) {
      newArray.push(array.slice(index, (index += subGroupLength)));
    }
    return newArray;
  };

  addTrendline = (params, isAdd, isTransition) => {
    if (isAdd) {
      const leftXArr = [],
        rightXArr = [],
        newYSpotArr = this.group(params.YSpotArr, params.samples.length),
        newYSpotArrBackUp = this.group(params.YSpotArr, params.samples.length),
        newColorArr = [...new Set(params.colorArr)].reverse(),
        trendLine_g = params.svg
          .append("g")
          .attr("class", "trend-line-container");

      for (let item of params.columns_chart) {
        leftXArr.push(params.x(item) + params.x.bandwidth());
        rightXArr.push(params.x(item));
      }

      leftXArr.pop();
      rightXArr.shift();
      newYSpotArrBackUp.pop();
      newYSpotArrBackUp.shift();

      newYSpotArrBackUp.forEach(item => {
        item.forEach(items => {
          item.push(items);
        });
      });

      const backupArr_beforeflat = newYSpotArrBackUp.flat("Infinity"),
        newYSpotOtherArr = this.group(
          backupArr_beforeflat,
          params.samples.length
        ),
        group_obj = {};

      newYSpotOtherArr.unshift(newYSpotArr[0]);
      newYSpotOtherArr.push(newYSpotArr[newYSpotArr.length - 1]);

      leftXArr.forEach((item, index) => {
        let group_detail = `group${index + 1}`;
        group_obj[group_detail] = {};
        group_obj[group_detail]["x1"] = item;
        group_obj[group_detail]["y1"] = newYSpotOtherArr[index * 2];
        group_obj[group_detail]["x2"] = rightXArr[index];
        group_obj[group_detail]["y2"] = newYSpotOtherArr[index * 2 + 1];
        group_obj[group_detail]["x3"] = rightXArr[index];
        group_obj[group_detail]["y3"] = params.y(0);
        group_obj[group_detail]["x4"] = item;
        group_obj[group_detail]["y4"] = params.y(0);
      });

      leftXArr.forEach((item, index) => {
        let group_detail = group_obj[`group${index + 1}`],
          y2_arr = group_detail["y2"].reverse(),
          y1_arr = group_detail["y1"].reverse();

        y1_arr.forEach((items, i) => {
          let x1 = group_detail["x1"],
            x2 = group_detail["x2"],
            x3 = group_detail["x3"],
            x4 = group_detail["x4"];
          let y1 = items,
            y2 = y2_arr[i],
            y3 = group_detail["y3"],
            y4 = group_detail["y4"];

          let trendLine_g_other = trendLine_g.append("path");

          if (isTransition) {
            trendLine_g_other
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr("class", `path_${params.eventsArrReverse[i]}`)
              .attr("fill-opacity", 0.2);
          } else {
            trendLine_g_other
              .transition()
              .duration(1000)
              .attr("d", `M${x1},${y1}L${x2},${y2}L${x3},${y3}L${x4},${y4}`)
              .attr("fill", newColorArr[i])
              .attr("class", `path_${params.eventsArrReverse[i]}`)
              .attr("fill-opacity", 0.2);
          }
        });
      });
    } else {
      d3.select(".trend-line-container").remove();
    }
  };

  rotateMethods = (params, rotate) => {
    const { xAxisSet } = this.state;
    let { xLines_path } = params,
      translate_v = 0,
      translate_h = 10;
    xLines_path
      .selectAll("text")
      .attr("fill", xAxisSet.x_text_color)
      .attr("font-size", xAxisSet.x_text_size)
      .attr("font-family", xAxisSet.x_text_font);
    if (rotate === "45") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} ${0} ${0})`);
    } else if (rotate === "0") {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "middle")
        .attr("transform", `rotate(${rotate} ${0} ${0})`);
    } else {
      xLines_path
        .selectAll("text")
        .attr("text-anchor", "start")
        .attr("transform", `rotate(${rotate} ${translate_v} ${translate_h})`);
    }
  };

  /*
  
  
  
  
  
  */

  render() {
    const {
      classificationLevelOption,
      radioValue,
      classificationLevel,
      groupLevel,
      plainOptions,
      dataSource,
      columns,
      downloadOptions,
      loading,
      chartSet,
      themeSet,
      xAxisSet,
      yAxisSet,

      treat
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类学组成分析"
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
                  className="project-overview"
                  style={{ height: "600px", overflow: "auto" }}
                >
                  <div className="chart">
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
                <div className="project-overview left-process-overview">
                  {/* <TableTitleComponent
                    title="各水平微生物分类单元数统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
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
                  <CollapseComponent
                    collapseData={classificationAnalysis_data}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={classificationLevel}
                      selectOptionsArr={classificationLevelOption}
                      labelName="分类水平"
                      selectChange={value =>
                        this.selectChange("classificationLevel", value)
                      }
                    />
                    <SelectAnalysisComponent
                      value={groupLevel}
                      selectOptionsArr={["grouped", "ungrouped"]}
                      labelName="分组水平"
                      selectChange={value =>
                        this.selectChange("groupLevel", value)
                      }
                    />
                    <RadioAnalysisComponent
                      labelName="添加趋势线"
                      radioValue={radioValue}
                      radioList={[
                        { value: true, name: "是" },
                        {
                          value: false,
                          name: "否"
                        }
                      ]}
                      radioChange={this.radioChange}
                    />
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
                          <SelectComponent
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
                            checkboxName="添加趋势线"
                            checked={chartSet.style}
                            checkboxChartChange={this.checkboxChartChange}
                          />

                          <RadioComponent
                            radioArr={[
                              { value: "bottom", name: "下" },
                              { value: "right", name: "右" }
                            ]}
                            value={chartSet.legend_pos}
                            labelName="图注位置"
                            radioChartChange={this.radioChartChange}
                          />

                          {/* <SelectComponent
                            selectOptionsArr={barWidthArr}
                            value={chartSet.bar_width}
                            labelName="条形宽度"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "bar_width"
                              )
                            }
                          /> */}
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

export default ClassificationAnalysis;
