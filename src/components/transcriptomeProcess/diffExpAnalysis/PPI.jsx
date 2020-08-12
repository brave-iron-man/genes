import $ from "jquery";
import * as d3 from "d3";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Tooltip, message, Dropdown, Menu } from "antd";
import store from "../../../redux/config/Store";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { common_data } from "../../../utils/collapseData";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  checkBoxChangeMethod,
  dataReorganization,
  searchMethod,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  SelectIconColumnComponent,
  valueArr,
  valueRgbArr,
  flowerColors,
  flowerArr,
  SelectOtherComponent,
  ColpickComponent,
  SelectComponent,
  SelectColpickComponent,
  MultiSelectComponent,
  Transparency,
  LabelSwitchComponent,
  RadioWordwrap,
  IconFoldComponent,
  InputAddonComponent,
  SelectOwnComponent,
  AlternativeScheme,
  MultiCheckboxComponent,
  SlideSwitch
} from "../../common/analysisCommon/FormComponent";
import api from "../../../fetch/transcriptome";
import { handleFetchPostJson } from "../../../request/request";
import { chart } from "highcharts";
import { thisExpression } from "@babel/types";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const scoreRe = /^(0|0\.[0-9]{0,2})$/;
const fontFamilyArr = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Calibri", value: "Calibri" },
  { name: "verdana", value: "verdana" },
  { name: "微软雅黑", value: "Microsoft Yahei" },
  { name: "宋体", value: "SimSun" },
  { name: "仿宋", value: "FangSong" },
  { name: "楷体", value: "KaiTi" },
  { name: "黑体", value: "SimHei" }
];

const fontsizeArr = [
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "17",
  "18",
  "19",
  "20"
];
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 svg",
    type: "svg"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  }
];
const flatArr = [
  {
    name: "节点属性表",
    type: "nodeTable"
  },
  {
    name: "互作关系表",
    type: "relateTable"
  }
];

const symbolIcon = {
  circle: d3.symbolCircle,
  cross: d3.symbolCross,
  diamond: d3.symbolDiamond,
  square: d3.symbolSquare,
  star: d3.symbolStar,
  triangle: d3.symbolTriangle,
  wye: d3.symbolWye
};
const lineArr = [1, 2, 3, 4, 5];
const symbolR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const realR = {
  1: 50,
  2: 100,
  3: 150,
  4: 200,
  5: 250,
  6: 300,
  7: 350,
  8: 400,
  9: 450,
  10: 500
};
const symbolArr = [
  {
    name: (
      <IconFont
        icon="icon-round"
        style={{ color: "#ccc", fontSize: 13, marginLeft: 2 }}
      />
    ),
    value: "circle"
  },
  {
    name: (
      <IconFont
        icon="icon-square"
        style={{ color: "#ccc", fontSize: 12, marginLeft: 2 }}
      />
    ),
    value: "square"
  },
  {
    name: (
      <IconFont icon="icon-triangle" style={{ color: "#ccc", fontSize: 13 }} />
    ),
    value: "triangle"
  },
  {
    name: <IconFont icon="icon-symbolcross" style={{ color: "#ccc" }} />,
    value: "cross"
  },
  {
    name: (
      <IconFont
        icon="icon-symbolstar"
        style={{ color: "#ccc", fontSize: 18 }}
      />
    ),
    value: "star"
  },
  {
    name: (
      <IconFont
        icon="icon-symboldiamond"
        style={{ color: "#ccc", fontSize: 20, marginLeft: -2 }}
      />
    ),
    value: "diamond"
  },
  {
    name: <IconFont icon="icon-symbolwye" style={{ color: "#ccc" }} />,
    value: "wye"
  }
];
let lineShapeArr = [
  {
    value: "0",
    name: (
      <img
        src={require("../../../image/straigh_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "10 10",
    name: (
      <img
        src={require("../../../image/short_straight_line.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "2 2",
    name: (
      <img src={require("../../../image/point.png")} style={{ width: 180 }} />
    )
  },
  {
    value: "10 10 2 2",
    name: (
      <img
        src={require("../../../image/dash_dot.png")}
        style={{ width: 180 }}
      />
    )
  },
  {
    value: "20 10 2 2",
    name: (
      <img
        src={require("../../../image/long_dash.png")}
        style={{ width: 180 }}
      />
    )
  }
];

const transArrayByName = (array, name) => {
  let rarray = [];
  let tjson = {};
  let arr = [];
  array.map(function(a) {
    if (typeof a == "object") {
      if (!tjson[a[name]]) {
        tjson[a[name]] = true;
        rarray.push(a);
      }
    } else {
      if (!tjson[a]) {
        tjson[a] = true;
        rarray.push(a);
      }
    }
  });
  rarray.forEach((item, index) => {
    arr.push({
      name: item.group,
      value: item.group,
      size: 1,
      symbol: "circle",
      color: "#3A4892"
    });
  });
  return arr;
};
const chartSet = {
  colorLeft: "up",
  colorRight: "#3A4892",
  symbolLeft: "up",
  symbolRight: "circle",
  dotLeft: "up",
  dotRight: 1,
  lineShape: "0",
  lineWidth: 2,
  lineColor: "#c1c1c1"
};

const themeSet = {
  main_title: "",
  main_title_font: "Arial",
  main_title_size: "13",
  main_title_color: "#000000"
};

const labelSet = {
  labelBool: false,
  label_font: "Arial",
  label_font_size: "13",
  label_font_color: "#000000"
};

const long_chapter = "5_diffExp/5.8_PPI";
const chapter = "PPI";
var nodesArr = [
  { id: "Myriel", group: "up" },
  { id: "Napoleon", group: "up" },
  { id: "Mlle.Baptistine", group: "up" },
  { id: "Mme.Magloire", group: "up" },
  { id: "CountessdeLo", group: "up" },
  { id: "Geborand", group: "up" },
  { id: "Champtercier", group: "up" },
  { id: "Cravatte", group: "up" },
  { id: "Count", group: "up" },
  { id: "OldMan", group: "up" },
  { id: "Labarre", group: "up" },
  { id: "Valjean", group: "up" },
  { id: "Marguerite", group: "up" },
  { id: "Mme.deR", group: "up" },
  { id: "Isabeau", group: "up" },
  { id: "Gervais", group: "up" },
  { id: "Tholomyes", group: "up" },
  { id: "Listolier", group: "up" },
  { id: "Fameuil", group: "up" },
  { id: "Blacheville", group: "up" },
  { id: "Favourite", group: "up" },
  { id: "Dahlia", group: "up" },
  { id: "Zephine", group: "up" },
  { id: "Fantine", group: "up" },
  { id: "Mme.Thenardier", group: "up" },
  { id: "Thenardier", group: "up" },
  { id: "Cosette", group: "down" },
  { id: "Javert", group: "down" },
  { id: "Fauchelevent", group: "down" },
  { id: "Bamatabois", group: "down" },
  { id: "Perpetue", group: "down" },
  { id: "Simplice", group: "down" },
  { id: "Scaufflaire", group: "down" },
  { id: "Woman1", group: "down" },
  { id: "Judge", group: "down" },
  { id: "Champmathieu", group: "down" },
  { id: "Brevet", group: "down" },
  { id: "Chenildieu", group: "down" },
  { id: "Cochepaille", group: "down" },
  { id: "Pontmercy", group: "down" },
  { id: "Boulatruelle", group: "down" },
  { id: "Eponine", group: "down" },
  { id: "Anzelma", group: "down" },
  { id: "Woman2", group: "down" },
  { id: "MotherInnocent", group: "down" },
  { id: "Gribier", group: "down" },
  { id: "Jondrette", group: "down" },
  { id: "Mme.Burgon", group: "down" },
  { id: "Gavroche", group: "down" },
  { id: "Gillenormand", group: "down" },
  { id: "Magnon", group: "down" },
  { id: "Mlle.Gillenormand", group: "down" },
  { id: "Mme.Pontmercy", group: "down" },
  { id: "Mlle.Vaubois", group: "down" },
  { id: "Lt.Gillenormand", group: "down" },
  { id: "Marius", group: "down" },
  { id: "BaronessT", group: "down" },
  { id: "Mabeuf", group: "down" },
  { id: "Enjolras", group: "down" },
  { id: "Combeferre", group: "down" },
  { id: "Prouvaire", group: "down" },
  { id: "Feuilly", group: "down" },
  { id: "Courfeyrac", group: "down" },
  { id: "Bahorel", group: "down" },
  { id: "Bossuet", group: "down" },
  { id: "Joly", group: "down" },
  { id: "Grantaire", group: "down" },
  { id: "MotherPlutarch", group: "down" },
  { id: "Gueulemer", group: "down" },
  { id: "Babet", group: "down" },
  { id: "Claquesous", group: "down" },
  { id: "Montparnasse", group: "down" },
  { id: "Toussaint", group: "down" },
  { id: "Child1", group: "down" },
  { id: "Child2", group: "down" },
  { id: "Brujon", group: "down" },
  { id: "Mme.Hucheloup", group: "down" }
];
var linksArr = [
  { source: "Napoleon", target: "Myriel", value: "1" },
  { source: "Mlle.Baptistine", target: "Myriel", value: "8" },
  { source: "Mme.Magloire", target: "Myriel", value: "10" },
  { source: "Mme.Magloire", target: "Mlle.Baptistine", value: "6" },
  { source: "CountessdeLo", target: "Myriel", value: "1" },
  { source: "Geborand", target: "Myriel", value: "1" },
  { source: "Champtercier", target: "Myriel", value: "1" },
  { source: "Cravatte", target: "Myriel", value: "1" },
  { source: "Count", target: "Myriel", value: "2" },
  { source: "OldMan", target: "Myriel", value: "1" },
  { source: "Valjean", target: "Labarre", value: "1" },
  { source: "Valjean", target: "Mme.Magloire", value: "3" },
  { source: "Valjean", target: "Mlle.Baptistine", value: "3" },
  { source: "Valjean", target: "Myriel", value: "5" }
  // { source: "Marguerite", target: "Valjean", value: "1" },
  // { source: "Mme.deR", target: "Valjean", value: "1" },
  // { source: "Isabeau", target: "Valjean", value: "1" },
  // { source: "Gervais", target: "Valjean", value: "1" },
  // { source: "Listolier", target: "Tholomyes", value: "4" },
  // { source: "Fameuil", target: "Tholomyes", value: "4" },
  // { source: "Fameuil", target: "Listolier", value: "4" },
  // { source: "Blacheville", target: "Tholomyes", value: "4" },
  // { source: "Blacheville", target: "Listolier", value: "4" },
  // { source: "Blacheville", target: "Fameuil", value: "4" },
  // { source: "Favourite", target: "Tholomyes", value: "3" },
  // { source: "Favourite", target: "Listolier", value: "3" },
  // { source: "Favourite", target: "Fameuil", value: "3" },
  // { source: "Favourite", target: "Blacheville", value: "4" },
  // { source: "Dahlia", target: "Tholomyes", value: "3" },
  // { source: "Dahlia", target: "Listolier", value: "3" },
  // { source: "Dahlia", target: "Fameuil", value: "3" },
  // { source: "Dahlia", target: "Blacheville", value: "3" },
  // { source: "Dahlia", target: "Favourite", value: "5" },
  // { source: "Zephine", target: "Tholomyes", value: "3" },
  // { source: "Zephine", target: "Listolier", value: "3" },
  // { source: "Zephine", target: "Fameuil", value: "3" },
  // { source: "Zephine", target: "Blacheville", value: "3" },
  // { source: "Zephine", target: "Favourite", value: "4" },
  // { source: "Zephine", target: "Dahlia", value: "4" },
  // { source: "Fantine", target: "Tholomyes", value: "3" },
  // { source: "Fantine", target: "Listolier", value: "3" },
  // { source: "Fantine", target: "Fameuil", value: "3" },
  // { source: "Fantine", target: "Blacheville", value: "3" },
  // { source: "Fantine", target: "Favourite", value: "4" },
  // { source: "Fantine", target: "Dahlia", value: "4" },
  // { source: "Fantine", target: "Zephine", value: "4" },
  // { source: "Fantine", target: "Marguerite", value: "2" },
  // { source: "Fantine", target: "Valjean", value: "9" },
  // { source: "Mme.Thenardier", target: "Fantine", value: "2" },
  // { source: "Mme.Thenardier", target: "Valjean", value: "7" },
  // { source: "Thenardier", target: "Mme.Thenardier", value: "13" },
  // { source: "Thenardier", target: "Fantine", value: "1" },
  // { source: "Thenardier", target: "Valjean", value: "12" },
  // { source: "Cosette", target: "Mme.Thenardier", value: "4" },
  // { source: "Cosette", target: "Valjean", value: "31" },
  // { source: "Cosette", target: "Tholomyes", value: "1" },
  // { source: "Cosette", target: "Thenardier", value: "1" },
  // { source: "Javert", target: "Valjean", value: "17" },
  // { source: "Javert", target: "Fantine", value: "5" },
  // { source: "Javert", target: "Thenardier", value: "5" },
  // { source: "Javert", target: "Mme.Thenardier", value: "1" },
  // { source: "Javert", target: "Cosette", value: "1" },
  // { source: "Fauchelevent", target: "Valjean", value: "8" },
  // { source: "Fauchelevent", target: "Javert", value: "1" },
  // { source: "Bamatabois", target: "Fantine", value: "1" },
  // { source: "Bamatabois", target: "Javert", value: "1" },
  // { source: "Bamatabois", target: "Valjean", value: "2" },
  // { source: "Perpetue", target: "Fantine", value: "1" },
  // { source: "Simplice", target: "Perpetue", value: "2" },
  // { source: "Simplice", target: "Valjean", value: "3" },
  // { source: "Simplice", target: "Fantine", value: "2" },
  // { source: "Simplice", target: "Javert", value: "1" },
  // { source: "Scaufflaire", target: "Valjean", value: "1" },
  // { source: "Woman1", target: "Valjean", value: "2" },
  // { source: "Woman1", target: "Javert", value: "1" },
  // { source: "Judge", target: "Valjean", value: "3" },
  // { source: "Judge", target: "Bamatabois", value: "2" },
  // { source: "Champmathieu", target: "Valjean", value: "3" },
  // { source: "Champmathieu", target: "Judge", value: "3" },
  // { source: "Champmathieu", target: "Bamatabois", value: "2" },
  // { source: "Brevet", target: "Judge", value: "2" },
  // { source: "Brevet", target: "Champmathieu", value: "2" },
  // { source: "Brevet", target: "Valjean", value: "2" },
  // { source: "Brevet", target: "Bamatabois", value: "1" },
  // { source: "Chenildieu", target: "Judge", value: "2" },
  // { source: "Chenildieu", target: "Champmathieu", value: "2" },
  // { source: "Chenildieu", target: "Brevet", value: "2" },
  // { source: "Chenildieu", target: "Valjean", value: "2" },
  // { source: "Chenildieu", target: "Bamatabois", value: "1" },
  // { source: "Cochepaille", target: "Judge", value: "2" },
  // { source: "Cochepaille", target: "Champmathieu", value: "2" },
  // { source: "Cochepaille", target: "Brevet", value: "2" },
  // { source: "Cochepaille", target: "Chenildieu", value: "2" },
  // { source: "Cochepaille", target: "Valjean", value: "2" },
  // { source: "Cochepaille", target: "Bamatabois", value: "1" },
  // { source: "Pontmercy", target: "Thenardier", value: "1" },
  // { source: "Boulatruelle", target: "Thenardier", value: "1" },
  // { source: "Eponine", target: "Mme.Thenardier", value: "2" },
  // { source: "Eponine", target: "Thenardier", value: "3" },
  // { source: "Anzelma", target: "Eponine", value: "2" },
  // { source: "Anzelma", target: "Thenardier", value: "2" },
  // { source: "Anzelma", target: "Mme.Thenardier", value: "1" },
  // { source: "Woman2", target: "Valjean", value: "3" },
  // { source: "Woman2", target: "Cosette", value: "1" },
  // { source: "Woman2", target: "Javert", value: "1" },
  // { source: "MotherInnocent", target: "Fauchelevent", value: "3" },
  // { source: "MotherInnocent", target: "Valjean", value: "1" },
  // { source: "Gribier", target: "Fauchelevent", value: "2" },
  // { source: "Mme.Burgon", target: "Jondrette", value: "1" },
  // { source: "Gavroche", target: "Mme.Burgon", value: "2" },
  // { source: "Gavroche", target: "Thenardier", value: "1" },
  // { source: "Gavroche", target: "Javert", value: "1" },
  // { source: "Gavroche", target: "Valjean", value: "1" },
  // { source: "Gillenormand", target: "Cosette", value: "3" },
  // { source: "Gillenormand", target: "Valjean", value: "2" },
  // { source: "Magnon", target: "Gillenormand", value: "1" },
  // { source: "Magnon", target: "Mme.Thenardier", value: "1" },
  // { source: "Mlle.Gillenormand", target: "Gillenormand", value: "9" },
  // { source: "Mlle.Gillenormand", target: "Cosette", value: "2" },
  // { source: "Mlle.Gillenormand", target: "Valjean", value: "2" },
  // { source: "Mme.Pontmercy", target: "Mlle.Gillenormand", value: "1" },
  // { source: "Mme.Pontmercy", target: "Pontmercy", value: "1" },
  // { source: "Mlle.Vaubois", target: "Mlle.Gillenormand", value: "1" },
  // { source: "Lt.Gillenormand", target: "Mlle.Gillenormand", value: "2" },
  // { source: "Lt.Gillenormand", target: "Gillenormand", value: "1" },
  // { source: "Lt.Gillenormand", target: "Cosette", value: "1" },
  // { source: "Marius", target: "Mlle.Gillenormand", value: "6" },
  // { source: "Marius", target: "Gillenormand", value: "12" },
  // { source: "Marius", target: "Pontmercy", value: "1" },
  // { source: "Marius", target: "Lt.Gillenormand", value: "1" },
  // { source: "Marius", target: "Cosette", value: "21" },
  // { source: "Marius", target: "Valjean", value: "19" },
  // { source: "Marius", target: "Tholomyes", value: "1" },
  // { source: "Marius", target: "Thenardier", value: "2" },
  // { source: "Marius", target: "Eponine", value: "5" },
  // { source: "Marius", target: "Gavroche", value: "4" },
  // { source: "BaronessT", target: "Gillenormand", value: "1" },
  // { source: "BaronessT", target: "Marius", value: "1" },
  // { source: "Mabeuf", target: "Marius", value: "1" },
  // { source: "Mabeuf", target: "Eponine", value: "1" },
  // { source: "Mabeuf", target: "Gavroche", value: "1" },
  // { source: "Enjolras", target: "Marius", value: "7" },
  // { source: "Enjolras", target: "Gavroche", value: "7" },
  // { source: "Enjolras", target: "Javert", value: "6" },
  // { source: "Enjolras", target: "Mabeuf", value: "1" },
  // { source: "Enjolras", target: "Valjean", value: "4" },
  // { source: "Combeferre", target: "Enjolras", value: "15" },
  // { source: "Combeferre", target: "Marius", value: "5" },
  // { source: "Combeferre", target: "Gavroche", value: "6" },
  // { source: "Combeferre", target: "Mabeuf", value: "2" },
  // { source: "Prouvaire", target: "Gavroche", value: "1" },
  // { source: "Prouvaire", target: "Enjolras", value: "4" },
  // { source: "Prouvaire", target: "Combeferre", value: "2" },
  // { source: "Feuilly", target: "Gavroche", value: "2" },
  // { source: "Feuilly", target: "Enjolras", value: "6" },
  // { source: "Feuilly", target: "Prouvaire", value: "2" },
  // { source: "Feuilly", target: "Combeferre", value: "5" },
  // { source: "Feuilly", target: "Mabeuf", value: "1" },
  // { source: "Feuilly", target: "Marius", value: "1" },
  // { source: "Courfeyrac", target: "Marius", value: "9" },
  // { source: "Courfeyrac", target: "Enjolras", value: "17" },
  // { source: "Courfeyrac", target: "Combeferre", value: "13" },
  // { source: "Courfeyrac", target: "Gavroche", value: "7" },
  // { source: "Courfeyrac", target: "Mabeuf", value: "2" },
  // { source: "Courfeyrac", target: "Eponine", value: "1" },
  // { source: "Courfeyrac", target: "Feuilly", value: "6" },
  // { source: "Courfeyrac", target: "Prouvaire", value: "3" },
  // { source: "Bahorel", target: "Combeferre", value: "5" },
  // { source: "Bahorel", target: "Gavroche", value: "5" },
  // { source: "Bahorel", target: "Courfeyrac", value: "6" },
  // { source: "Bahorel", target: "Mabeuf", value: "2" },
  // { source: "Bahorel", target: "Enjolras", value: "4" },
  // { source: "Bahorel", target: "Feuilly", value: "3" },
  // { source: "Bahorel", target: "Prouvaire", value: "2" },
  // { source: "Bahorel", target: "Marius", value: "1" },
  // { source: "Bossuet", target: "Marius", value: "5" },
  // { source: "Bossuet", target: "Courfeyrac", value: "12" },
  // { source: "Bossuet", target: "Gavroche", value: "5" },
  // { source: "Bossuet", target: "Bahorel", value: "4" },
  // { source: "Bossuet", target: "Enjolras", value: "10" },
  // { source: "Bossuet", target: "Feuilly", value: "6" },
  // { source: "Bossuet", target: "Prouvaire", value: "2" },
  // { source: "Bossuet", target: "Combeferre", value: "9" },
  // { source: "Bossuet", target: "Mabeuf", value: "1" },
  // { source: "Bossuet", target: "Valjean", value: "1" },
  // { source: "Joly", target: "Bahorel", value: "5" },
  // { source: "Joly", target: "Bossuet", value: "7" },
  // { source: "Joly", target: "Gavroche", value: "3" },
  // { source: "Joly", target: "Courfeyrac", value: "5" },
  // { source: "Joly", target: "Enjolras", value: "5" },
  // { source: "Joly", target: "Feuilly", value: "5" },
  // { source: "Joly", target: "Prouvaire", value: "2" },
  // { source: "Joly", target: "Combeferre", value: "5" },
  // { source: "Joly", target: "Mabeuf", value: "1" },
  // { source: "Joly", target: "Marius", value: "2" },
  // { source: "Grantaire", target: "Bossuet", value: "3" },
  // { source: "Grantaire", target: "Enjolras", value: "3" },
  // { source: "Grantaire", target: "Combeferre", value: "1" },
  // { source: "Grantaire", target: "Courfeyrac", value: "2" },
  // { source: "Grantaire", target: "Joly", value: "2" },
  // { source: "Grantaire", target: "Gavroche", value: "1" },
  // { source: "Grantaire", target: "Bahorel", value: "1" },
  // { source: "Grantaire", target: "Feuilly", value: "1" },
  // { source: "Grantaire", target: "Prouvaire", value: "1" },
  // { source: "MotherPlutarch", target: "Mabeuf", value: "3" },
  // { source: "Gueulemer", target: "Thenardier", value: "5" },
  // { source: "Gueulemer", target: "Valjean", value: "1" },
  // { source: "Gueulemer", target: "Mme.Thenardier", value: "1" },
  // { source: "Gueulemer", target: "Javert", value: "1" },
  // { source: "Gueulemer", target: "Gavroche", value: "1" },
  // { source: "Gueulemer", target: "Eponine", value: "1" },
  // { source: "Babet", target: "Thenardier", value: "6" },
  // { source: "Babet", target: "Gueulemer", value: "6" },
  // { source: "Babet", target: "Valjean", value: "1" },
  // { source: "Babet", target: "Mme.Thenardier", value: "1" },
  // { source: "Babet", target: "Javert", value: "2" },
  // { source: "Babet", target: "Gavroche", value: "1" },
  // { source: "Babet", target: "Eponine", value: "1" },
  // { source: "Claquesous", target: "Thenardier", value: "4" },
  // { source: "Claquesous", target: "Babet", value: "4" },
  // { source: "Claquesous", target: "Gueulemer", value: "4" },
  // { source: "Claquesous", target: "Valjean", value: "1" },
  // { source: "Claquesous", target: "Mme.Thenardier", value: "1" },
  // { source: "Claquesous", target: "Javert", value: "1" },
  // { source: "Claquesous", target: "Eponine", value: "1" },
  // { source: "Claquesous", target: "Enjolras", value: "1" },
  // { source: "Montparnasse", target: "Javert", value: "1" },
  // { source: "Montparnasse", target: "Babet", value: "2" },
  // { source: "Montparnasse", target: "Gueulemer", value: "2" },
  // { source: "Montparnasse", target: "Claquesous", value: "2" },
  // { source: "Montparnasse", target: "Valjean", value: "1" },
  // { source: "Montparnasse", target: "Gavroche", value: "1" },
  // { source: "Montparnasse", target: "Eponine", value: "1" },
  // { source: "Montparnasse", target: "Thenardier", value: "1" },
  // { source: "Toussaint", target: "Cosette", value: "2" },
  // { source: "Toussaint", target: "Javert", value: "1" },
  // { source: "Toussaint", target: "Valjean", value: "1" },
  // { source: "Child1", target: "Gavroche", value: "2" },
  // { source: "Child2", target: "Gavroche", value: "2" },
  // { source: "Child2", target: "Child1", value: "3" },
  // { source: "Brujon", target: "Babet", value: "3" },
  // { source: "Brujon", target: "Gueulemer", value: "3" },
  // { source: "Brujon", target: "Thenardier", value: "3" },
  // { source: "Brujon", target: "Gavroche", value: "1" },
  // { source: "Brujon", target: "Eponine", value: "1" },
  // { source: "Brujon", target: "Claquesous", value: "1" },
  // { source: "Brujon", target: "Montparnasse", value: "1" },
  // { source: "Mme.Hucheloup", target: "Bossuet", value: "1" },
  // { source: "Mme.Hucheloup", target: "Joly", value: "1" },
  // { source: "Mme.Hucheloup", target: "Grantaire", value: "1" },
  // { source: "Mme.Hucheloup", target: "Bahorel", value: "1" },
  // { source: "Mme.Hucheloup", target: "Courfeyrac", value: "1" },
  // { source: "Mme.Hucheloup", target: "Gavroche", value: "1" },
  // { source: "Mme.Hucheloup", target: "Enjolras", value: "1" }
];

class PPI extends Component {
  constructor(props) {
    super(props);
    this.state = {
      chartSet: {
        ...chartSet
      },
      themeSet: {
        ...themeSet
      },
      labelSet: {
        ...labelSet
      },

      activeKey: "1",
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      downloadOptions: [],
      columns_backend: [],
      originalData: [],
      reSet: false,
      tableTitle: "节点属性表",
      nodesArr: [],
      linksArr: [],
      colorsArr: [
        {
          name: "up",
          value: "up",
          size: 1,
          symbol: "circle",
          color: "#3A4892"
        },
        {
          name: "down",
          value: "down",
          size: 1,
          symbol: "circle",
          color: "#ED0000"
        }
      ],

      record_list: [],
      record: "",
      alternativeValue: "",
      alternativeArr: [],
      compare_detail: [],
      compareArr: [],
      sigMethod: "",
      sigLevel: "",
      FC: "",
      score: "",

      recordValue: "origin",
      newPlan: true,
      activeKey: "1",
      treat: "",
      resultArr: [],
      isFoldL: false,
      runBool: false,
      is_async: false
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.container = document.querySelector("#container-network");
    // this.setState(
    //   {
    //     width: this.container.clientWidth,
    //     height: this.container.clientHeight
    //   },
    //   () => {
    //     this.drawFn();
    //   }
    // );
    this.PPIGroup({
      project_id: this.project_id
    });
    this.statsRlist();
    // $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    removeColPickMethod();
  }

  // 获取5.2分析记录数据
  statsRlist = () => {
    handleFetchPostJson(api.stats_rlist, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let record_list = [];
          data.record_list.forEach((item, index) => {
            record_list.push({
              ...item,
              name: item.record,
              value: item.record
            });
          });
          this.setState({
            record_list
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 蛋白网络互作分析比较组方案获取
  PPIGroup = (params, type) => {
    handleFetchPostJson(api.PPI_group, {
      ...params,
      chapter
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.PPIRecord(
            {
              ...params,
              compare_group: data.compare_detail[0]
            },
            type
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 获取数据
  PPIRecord = (params, type) => {
    handleFetchPostJson(api.PPI_record, params)
      .then(({ data }) => {
        if (data.code === 2000) {
          let nodeTable = dataReorganization(
            data.res.attributes_file.show_data || []
          );
          let relateTable = dataReorganization(
            data.res.network_file.show_data || []
          );
          let downloadOptions = [
            {
              down_format: "节点属性表",
              down_url: data.res.attributes_file.down_link
            },
            {
              down_format: "互作关系表",
              down_url: data.res.network_file.down_link
            }
          ];
          // console.log(
          //   transArrayByName(
          //     data.res.json_data.plot_data[params.compare_group].nodes,
          //     "group"
          //   )
          // );
          this.setState(
            {
              nodeTable,
              relateTable,
              downloadOptions,
              columns: nodeTable.columns,
              originalData: nodeTable.data,
              dataSource: nodeTable.data,
              columns_backend: nodeTable.columns,
              plainOptions: nodeTable.plainOptions,
              nodesArr:
                data.res.json_data.plot_data[params.compare_group].nodes,
              linksArr:
                data.res.json_data.plot_data[params.compare_group].links,
              compare_group: params.compare_group,
              FC: data.FC,
              score: data.score,
              record: data.base_record || "origin",
              sigLevel: data.sigLevel,
              sigMethod: data.sigMethod,
              compare_name: data.compare_name,
              compare_detail: data.compare_detail,
              compareArr: data.compare_detail,
              width: this.container.clientWidth,
              height: this.container.clientHeight
            },
            () => {
              this.drawFn();
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 运行
  transPpi = () => {
    const {
      record,
      score,
      compare_name,
      compare_detail,
      sigMethod,
      FC,
      sigLevel,
      runBool
    } = this.state;
    if (!record) {
      message.error("差异结果不存在！");
    } else if (!score) {
      message.error("互作分值不能为空！");
    }
    this.setState({
      runBool: true
    });
    let params = record === "origin" ? {} : { base_record: record };
    handleFetchPostJson(api.trans_ppi, {
      ...params,
      project_id: this.project_id,
      score: Number(score).toString(),
      compare_name,
      compare_detail,
      sigMethod,
      FC,
      sigLevel
    })
      .then(({ data }) => {
        if (data.is_async) {
          message.success(
            <span
              style={{
                display: "inline-block",
                textAlign: "left",
                verticalAlign: "top"
              }}
            >
              分析任务已提交，请稍后选择刷新！ <br />
              <span style={{ marginLeft: -25 }}>记录号为：{data.rnumber}</span>
            </span>
          );
        } else {
          message.success(data.rnumber);
          this.PPIGroup(
            {
              project_id: this.project_id,
              record: data.rnumber
            },
            "run"
          );
          this.setState({
            recordValue: res.data.rnumber
          });
        }
        this.setState({
          runBool: false
        });
      })
      .catch(err => {
        this.setState({
          runBool: false
        });
      });
  };

  // 画图
  drawFn = () => {
    d3.select("#svg-network").remove();
    const {
      width,
      height,
      chartSet,
      themeSet,
      labelSet,
      colorsArr,
      nodesArr,
      linksArr
    } = this.state;
    var tooltip = d3
      .select("body")
      .append("div")
      .attr("class", "tooltip-network-ppi")
      .style("opacity", 0);
    const svg = d3
      .select("#container-network")
      .append("svg")
      .attr("width", "100%")
      .attr("height", "100%")
      .attr("class", "svg-network")
      .attr("id", "svg-network");

    const legend = svg
      .append("g")
      .attr("class", "legend-network-ppi")
      .attr("visibility", "hidden")
      .selectAll(".legend-network-ppi-child")
      .data(colorsArr)
      .attr("transform", (d, index) => `translate(0, ${index * 20})`);

    legend
      .select("path")
      .attr(
        "d",
        d3
          .symbol()
          .type(d => symbolIcon[d.symbol])
          .size(150)
      )
      .attr("fill", d => d.color)
      .attr("class", d => `legend-network-ppi-${d.name}`);

    legend
      .select("text")
      .text(d => d.name)
      .attr("x", 15)
      .attr("dominant-baseline", "middle")
      .attr("fill", "rgb(102, 102, 102)");

    const legendUpdate = legend.enter();
    const legendExit = legend.exit();
    const legendUpdateBox = legendUpdate
      .append("g")
      .attr("class", "legend-network-ppi-child")
      .attr("transform", (d, index) => `translate(0, ${index * 20})`);

    legendUpdateBox
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type(d => symbolIcon[d.symbol])
          .size(150)
      )
      .attr("fill", d => d.color)
      .attr("class", d => `legend-network-ppi-${d.name}`);

    legendUpdateBox
      .append("text")
      .text(d => d.name)
      .attr("x", 15)
      .attr("dominant-baseline", "middle")
      .attr("fill", "rgb(102, 102, 102)");

    legendExit.remove();

    const lWidth = d3
      .select(".legend-network-ppi")
      .node()
      .getBBox().width;
    d3.select(".legend-network-ppi")
      .attr("transform", `translate(${width - lWidth}, 20)`)
      .attr("visibility", "visible");

    // 主标题
    svg
      .append("text")
      .text(themeSet.main_title)
      .attr("fill", themeSet.main_title_color)
      .attr("font-size", themeSet.main_title_size)
      .attr("font-family", themeSet.main_title_font)
      .attr("class", "theme-network-ppi")
      .attr("transform", `translate(${width / 2}, 15)`)
      .attr("text-anchor", "middle");

    const tHeight = d3
      .select(".theme-network-ppi")
      .node()
      .getBBox().height;

    const simulation = d3
      .forceSimulation()
      .nodes(nodesArr)
      .force(
        "link",
        d3.forceLink().id(d => d.id)
      )
      // .force(
      //   "charge",
      //   d3
      //     .forceManyBody()
      //     .strength(0)
      //     .distanceMax(0)
      // )
      .force("charge", null)
      .force("center", d3.forceCenter(width / 2, (height - tHeight) / 2))
      .on("tick", ticked)
      .on("end", function() {
        console.log(2222);
      });

    simulation.force("link").links(linksArr);

    const R = 6;

    let link = svg
      .selectAll("line")
      .data(linksArr)
      .enter()
      .append("line")
      .attr("class", "link-network-ppi")
      .attr("stroke-width", chartSet.lineWidth)
      .attr("stroke", chartSet.lineColor)
      .attr("stroke-dasharray", chartSet.lineShape)
      .on("mouseover", function(d) {
        tooltip
          .transition()
          .duration(300)
          .style("opacity", 1);
        tooltip
          .html(
            `Source: ${d.source.id}<p/>
            Target: ${d.target.id}<p/>
            Strength: ${d.value}`
          )
          .style("left", d3.event.pageX + "px")
          .style("top", d3.event.pageY + 10 + "px");
      })
      .on("mouseout", function() {
        tooltip
          .transition()
          .duration(100)
          .style("opacity", 0);
      })
      .on("mouseout.fade", fade(1))
      .on("mousemove", function() {
        tooltip
          .style("left", d3.event.pageX + "px")
          .style("top", d3.event.pageY + 10 + "px");
      });

    let node = svg
      .selectAll(".node-network-ppi")
      .data(nodesArr)
      .enter()
      .append("g")
      .attr("class", "node-network-ppi")
      .call(
        d3
          .drag()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended)
      );
    node
      .append("path")
      .attr(
        "d",
        d3
          .symbol()
          .type(d => {
            let index = colorsArr.findIndex(
              (item, index) => item.name === d.group
            );
            return symbolIcon[colorsArr[index].symbol];
          })
          .size(d => {
            let index = colorsArr.findIndex(
              (item, index) => item.name === d.group
            );
            return realR[colorsArr[index].size];
          })
      )
      .attr("class", d => `symbol-network-ppi symbol-network-ppi-${d.group}`)
      .attr("fill", function(d) {
        let index = colorsArr.findIndex((item, index) => item.name === d.group);
        return colorsArr[index].color;
      })
      .on("mouseover", function(d) {
        tooltip
          .transition()
          .duration(300)
          .style("opacity", 0.8);
        tooltip
          .html("Name:" + d.id + "<p/>group:" + d.group)
          .style("left", d3.event.pageX + "px")
          .style("top", d3.event.pageY + 10 + "px");
      })
      .on("mouseover.fade", fade(0.1))
      .on("mouseout", function() {
        tooltip
          .transition()
          .duration(100)
          .style("opacity", 0);
      })
      .on("mouseout.fade", fade(1))
      .on("mouseout.fade2", console.log("linkedByIndex"))
      .on("mousemove", function() {
        tooltip
          .style("left", d3.event.pageX + "px")
          .style("top", d3.event.pageY + 10 + "px");
      })
      .on("dblclick", releasenode);

    node
      .append("text")
      .attr("x", 0)
      .attr("dy", "-0.5em")
      .text(d => d.id)
      .attr("text-anchor", "middle")
      .attr("class", "symbol-network-ppi-text")
      .attr("fill", labelSet.label_font_color)
      .attr("font-size", labelSet.label_font_size)
      .attr("font-family", labelSet.label_font)
      .attr("visibility", chartSet.labelBool ? "visible" : "hidden");

    function ticked() {
      console.log(111);
      link
        .attr("x1", d => {
          // return d.source.x;
          return d.source.x >= width - R - 1
            ? width - R - 1
            : d.source.x <= R + 1
            ? R + 1
            : d.source.x;
        })
        .attr("y1", d => {
          // return d.source.y + tHeight;
          return d.source.y >= height - R - 1 - tHeight
            ? height - R - 1 - tHeight
            : d.source.y <= R + 1
            ? R + 1
            : d.source.y;
        })
        .attr("x2", d => {
          // return d.target.x;
          return d.target.x >= width - R - 1
            ? width - R - 1
            : d.target.x <= R + 1
            ? R + 1
            : d.target.x;
        })
        .attr("y2", d => {
          // return d.target.y + tHeight;
          return d.target.y >= height - R - 1 - tHeight
            ? height - R - 1 - tHeight
            : d.target.y <= R + 1
            ? R + 1
            : d.target.y;
        });

      node.attr("transform", d => {
        return `translate(${
          // d.x
          d.x >= width - R - 1 ? width - R - 1 : d.x <= R + 1 ? R + 1 : d.x
        },${
          // d.y + tHeight
          d.y >= height - R - 1 - tHeight
            ? height - R - 1 - tHeight
            : d.y <= R + 1
            ? R + 1
            : d.y
        })`;
      });
    }

    function dragstarted(d) {
      // simulation.force("charge", d3.forceManyBody());
      if (!d3.event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(d) {
      // console.log(
      //   d3
      //     .select(`.symbol-network-ppi-${d.group}`)
      //     .node()
      //     .getBBox()
      // );
      d.fx =
        d3.event.x >= width - R - 1
          ? width - R - 1
          : d3.event.x <= R + 1
          ? R + 1
          : d3.event.x;

      d.fy =
        d3.event.y >= height - R - 1 - tHeight
          ? height - R - 1 - tHeight
          : d3.event.y <= R + 1
          ? R + 1
          : d3.event.y;
    }

    function dragended(d) {
      if (!d3.event.active) simulation.alphaTarget(0);
    }
    function releasenode(d) {
      d.fx = null;
      d.fy = null;
    }

    const linkedByIndex = {};
    linksArr.forEach(d => {
      linkedByIndex[`${d.source.index},${d.target.index}`] = 1;
    });

    function isConnected(a, b) {
      return (
        linkedByIndex[`${a.index},${b.index}`] ||
        linkedByIndex[`${b.index},${a.index}`] ||
        a.index === b.index
      );
    }

    function fade(opacity) {
      return d => {
        node.style("stroke-opacity", function(o) {
          const thisOpacity = isConnected(d, o) ? 1 : opacity;
          this.setAttribute("fill-opacity", thisOpacity);
          return thisOpacity;
        });

        link.style("stroke-opacity", o =>
          o.source === d || o.target === d ? 1 : opacity
        );
      };
    }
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

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    const {
      chartSet,
      themeSet,
      labelSet,
      colorsArr,
      nodesArr,
      linksArr
    } = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[obj_name][name],
      onSubmit: (hsb, hex, rgb, el) => {
        if (obj_name === "chartSet") {
          chartSet[name] = `#${hex}`;
          if (name === "colorRight") {
            let index = colorsArr.findIndex(
              (item, index) => item.name === chartSet.colorLeft
            );
            colorsArr[index].color = `#${hex}`;
            if (nodesArr.length) {
              d3.selectAll(`.symbol-network-ppi-${chartSet.colorLeft}`).attr(
                "fill",
                `#${hex}`
              );
              d3.select(`.legend-network-ppi-${chartSet.symbolLeft}`).attr(
                "fill",
                `#${hex}`
              );
            }
          } else if (name === "lineColor") {
            if (nodesArr.length) {
              d3.selectAll(".link-network-ppi").attr("stroke", `#${hex}`);
            }
          }
        } else if (obj_name === "themeSet") {
          themeSet[name] = `#${hex}`;
          if (nodesArr.length) {
            d3.select(".theme-network-ppi").attr("fill", `#${hex}`);
          }
        } else if (obj_name === "labelSet") {
          labelSet[name] = `#${hex}`;
          if (nodesArr.length) {
            d3.selectAll(".symbol-network-ppi-text").attr("fill", `#${hex}`);
          }
        }
        $(el).colpickHide();
        this.setState({
          chartSet,
          themeSet,
          labelSet,
          colorsArr
        });
      }
    });
  };

  collapseChange = key => {
    if (key.includes("chartSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-chartSet-symbol",
          "chartSet",
          "colorRight"
        );
        this.bindColpickMethods(
          "#color-button-chartSet-line",
          "chartSet",
          "lineColor"
        );
      });
    }

    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-themeSet-title",
          "themeSet",
          "main_title_color"
        );
      });
    }

    if (key.includes("labelSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#color-button-labelSet-color",
          "labelSet",
          "label_font_color"
        );
      });
    }
  };

  differenceChange = (value, name) => {
    this.setState({
      [name]: value
    });
  };

  scoreFn = (value, name) => {
    if (scoreRe.test(value) || !value.length) {
      this.setState({
        [name]: value
      });
    }
  };

  selectChange = (value, name) => {
    const { chartSet, colorsArr, nodesArr, linksArr } = this.state;
    chartSet[name] = value;
    if (name === "colorLeft") {
      let index = colorsArr.findIndex((item, index) => item.name === value);
      chartSet.colorRight = colorsArr[index].color;
    } else if (name === "symbolLeft") {
      let index = colorsArr.findIndex((item, index) => item.name === value);
      chartSet.symbolRight = colorsArr[index].symbol;
    } else if (name === "symbolRight") {
      let index = colorsArr.findIndex(
        (item, index) => item.name === chartSet.symbolLeft
      );
      colorsArr[index].symbol = value;
      if (nodesArr.length) {
        d3.selectAll(`.symbol-network-ppi-${chartSet.symbolLeft}`).attr(
          "d",
          d3.symbol().type(symbolIcon[value])
        );
        d3.select(`.legend-network-ppi-${chartSet.symbolLeft}`).attr(
          "d",
          d3
            .symbol()
            .type(symbolIcon[value])
            .size(150)
        );
      }
    } else if (name === "dotLeft") {
      let index = colorsArr.findIndex((item, index) => item.name === value);
      chartSet.dotRight = colorsArr[index].size;
    } else if (name === "dotRight") {
      let index = colorsArr.findIndex(
        (item, index) => item.name === chartSet.symbolLeft
      );
      colorsArr[index].size = value;
      if (nodesArr.length) {
        d3.selectAll(`.symbol-network-ppi-${chartSet.dotLeft}`).attr(
          "d",
          d3.symbol().size(realR[value])
        );
      }
    }
    this.setState({
      chartSet,
      colorsArr
    });
  };

  selecteOtherChange = (value, type, obj_name, style) => {
    const { themeSet, nodesArr } = this.state;
    if (obj_name === "themeSet") {
      if (type === "font") {
        themeSet["main_title_font"] = value;
      } else {
        themeSet["main_title_size"] = value;
      }
    }
    this.setState(
      {
        themeSet
      },
      () => {
        if (nodesArr.length) {
          this.drawFn();
        }
      }
    );
  };

  selectChartChange = (value, type, name) => {
    const { chartSet, themeSet, labelSet, nodesArr } = this.state;
    if (type === "chartSet") {
      chartSet[name] = value;
    } else if (type === "themeSet") {
      themeSet[name] = value;
    } else if (type === "labelSet") {
      labelSet[name] = value;
    }
    this.setState({
      chartSet,
      themeSet,
      labelSet
    });
    if (nodesArr.length) {
      if (name === "lineShape") {
        d3.selectAll(".link-network-ppi").attr("stroke-dasharray", value);
      } else if (name === "lineWidth") {
        d3.selectAll(".link-network-ppi").attr("stroke-width", value);
      } else if (name === "labelBool") {
        d3.selectAll(".symbol-network-ppi-text").attr(
          "visibility",
          value ? "visible" : "hidden"
        );
      } else if (name === "label_font") {
        d3.selectAll(".symbol-network-ppi-text").attr("font-family", value);
      } else if (name === "label_font_size") {
        d3.selectAll(".symbol-network-ppi-text").attr("font-size", value);
      } else if (name === "main_title") {
        this.drawFn();
      }
    }
  };

  // 分析记录
  recordSelect = value => {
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
    this.PPIGroup(params, "record");
  };

  // 新建分组方案回调
  createPlan = () => {
    this.setState(state => ({
      newPlan: state.newPlan ? false : true
    }));
  };

  // 绘图导出或打印文件
  exportFile = type => {
    // const {
    //   width,
    //   height,
    //   barCircle,
    //   venn_data,
    //   flower_data,
    //   chartSet
    // } = this.state;
    // if (
    //   (chartSet.plot_mode === "venn" && !venn_data.length) ||
    //   (chartSet.plot_mode === "flower" && !flower_data.length) ||
    //   (chartSet.plot_mode === "difference" && !barCircle.length)
    // ) {
    //   message.error("暂无数据！");
    //   return;
    // }
    // if (chartSet.plot_mode === "venn") {
    //   if (type === "png") {
    //     $("#venn-container-format-png").click();
    //   } else {
    //     $("#venn-container-format-svg").click();
    //   }
    // } else {
    //   let svg = document.querySelector(
    //     `#${chartSet.plot_mode === "flower" ? "svg" : "svg-express"}`
    //   );
    //   let xml = new XMLSerializer().serializeToString(svg);
    //   handleFetchPostJson("transformer/svg", {
    //     source: xml,
    //     prefix: chartSet.plot_mode === "flower" ? "花瓣图" : "upset",
    //     type: type,
    //     size: [width, height]
    //   })
    //     .then(res => {
    //       if (res.data.errMsg === "ok") {
    //         window.location.href = res.data.file_url;
    //       } else {
    //         message.error("下载失败！");
    //       }
    //     })
    //     .catch(err => {
    //       message.error("下载失败！");
    //     });
    // }
  };

  resizeChange = () => {
    const { nodesArr } = this.state;
    this.setState(
      {
        width: this.container.clientWidth,
        height: this.container.clientHeight
      },
      () => {
        if (nodesArr.length) {
          this.drawFn();
        }
      }
    );
  };

  foldCallBack = value => {
    this.setState(
      {
        isFold: value
      },
      () => {
        this.resizeChange();
      }
    );
  };

  // 图形切换
  menuChart = () => {
    const {
      compare_detail,
      compare_group,
      recordValue,
      compareArr
    } = this.state;
    return (
      <Menu>
        {compareArr.map((item, index) => (
          <Menu.Item key={item}>
            <div
              style={{
                textAlign: "center",
                color: compare_group === item ? "#1d6af2" : "inherit"
              }}
              onClick={e => {
                let recordObj =
                  recordValue === "origin"
                    ? {}
                    : {
                        record: recordValue
                      };
                this.setState({
                  compare_group: item
                });
                this.PPIRecord(
                  {
                    project_id: this.project_id,
                    compare_group: item,
                    ...recordObj
                  },
                  "compare"
                );
                // this.setState(
                //   {
                //     plot_mode: item.name,
                //     chartSet: {
                //       ...JSON.parse(JSON.stringify(chartSet))
                //     },
                //     xAxisSet: {
                //       ...xAxisSet
                //     },
                //     yAxisSet: {
                //       ...yAxisSet
                //     },
                //     classSet: {
                //       ...classSet
                //     },
                //     themeSet: {
                //       ...themeSet
                //     },
                //     labelSet: {
                //       ...JSON.parse(JSON.stringify(labelSet))
                //     },
                //     exportArr: item.name === "venn" ? vennExport : flowerExport
                //   },
                //   () => {
                //     if (item.name === "venn" && venn_data.length) {
                //       this.vennFn();
                //     } else if (item.name === "flower" && flower_data.length) {
                //       if (d3.select("#svg").empty()) {
                //         this.drawFlower();
                //       } else {
                //         this.flowerUpdate();
                //       }
                //     } else if (item.name === "difference" && barCircle.length) {
                //       if (d3.select("#svg-express").empty()) {
                //         this.originDraw();
                //       } else {
                //         this.updateDraw();
                //       }
                //     }
                //   }
                // );
              }}
            >
              {item}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
  };
  render() {
    const {
      chartSet,
      themeSet,
      labelSet,
      activeKey,
      tableTitle,
      plainOptions,
      columns,
      dataSource,
      reSet,
      newPlan,
      recordValue,
      isFold,
      record_list,
      record,
      compare_name,
      alternativeArr,
      compare_detail,
      sigMethod,
      sigLevel,
      FC,
      score,
      runBool,
      colorsArr
    } = this.state;
    const menu = (
      <Menu>
        {flatArr.map((item, index) => (
          <Menu.Item key={item.type}>
            <div
              style={{
                textAlign: "center",
                color: tableTitle === item.name ? "#1d6af2" : "inherit"
              }}
              onClick={() => {
                this.setState(
                  {
                    reSet: true,
                    tableTitle: item.name,
                    columns: this.state[item.type].columns,
                    originalData: this.state[item.type].data,
                    dataSource: this.state[item.type].data,
                    columns_backend: this.state[item.type].columns,
                    plainOptions: this.state[item.type].plainOptions
                  },
                  () => {
                    this.setState({
                      reSet: false
                    });
                  }
                );
              }}
            >
              {item.name}
            </div>
          </Menu.Item>
        ))}
      </Menu>
    );
    return (
      <div className="analysis-container ppi-analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达量分析"
          secondTitle="蛋白网络互作分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" className="lp-content-center">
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
                    width: "100%"
                  }}
                >
                  <div style={{ position: "relative", marginBottom: 20 }}>
                    <AnalysisRecordComponent
                      {...{
                        refresh: true,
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
                    <Dropdown
                      trigger={["click"]}
                      overlay={this.menuChart()}
                      placement="bottomCenter"
                      getPopupContainer={() => {
                        return document.getElementById("fvd");
                      }}
                    >
                      <div
                        id="fvd"
                        style={{
                          position: "absolute",
                          top: 0,
                          right: 105,
                          borderRadius: 2,
                          background: "rgb(240, 240, 240)",
                          display: "flex",
                          alignItems: "center",
                          height: 32,
                          width: 100,
                          justifyContent: "center",
                          cursor: "pointer"
                        }}
                      >
                        <IconFont
                          icon="icon-image"
                          style={{ marginRight: "5px" }}
                        />
                        <span>比较组别</span>
                        <Icon
                          type="down"
                          style={{ marginBottom: -3, fontSize: 12 }}
                        />
                      </div>
                    </Dropdown>
                  </div>
                  <div
                    id="container-network"
                    style={{
                      // position: "relative",
                      // left: "50%",
                      // top: "50%",
                      // transform: "translate(-50%, -50%)",
                      width: "100%",
                      height: "calc(100% - 58px)"
                    }}
                  ></div>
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
                  <CollapseComponent collapseData={common_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectOwnComponent
                      labelName="差异结果"
                      selectArr={record_list}
                      selectValue={record}
                      selectChange={(value, option) => {
                        this.setState({
                          // compare_group:
                          //   record_list[option.props.index].compare_detail[0],
                          FC: record_list[option.props.index].FC,
                          record: record_list[option.props.index].record,
                          sigLevel: record_list[option.props.index].sigLevel,
                          sigMethod: record_list[option.props.index].sigMethod,
                          compare_name:
                            record_list[option.props.index].compare_name,
                          compare_detail:
                            record_list[option.props.index].compare_detail
                        });
                        this.differenceChange(value, "record");
                      }}
                      selectStyle={{ width: 260, marginLeft: 40 }}
                    />
                  </div>
                  <AlternativeScheme
                    labelName="比较方案"
                    disabled={true}
                    selectValue={compare_name}
                    selectArr={alternativeArr}
                    displayArr={compare_detail}
                    alternativeChange={value =>
                      this.differenceChange(value, "compare_name")
                    }
                    alternativeContainer={{
                      marginTop: 24,
                      marignBottom: 24,
                      marginLeft: 10
                    }}
                  />
                  <InputAddonComponent
                    labelName="检验方法"
                    inputValue={sigMethod}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="水平数值"
                    inputValue={sigLevel}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="差异倍数"
                    inputValue={FC}
                    disabled={true}
                    inputStyle={{ marginLeft: 40 }}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                  <InputAddonComponent
                    labelName="互作分值"
                    inputValue={score}
                    inputStyle={{ marginLeft: 40 }}
                    placeholder="取值范围[0, 1)"
                    onChange={e => this.scoreFn(e.target.value, "score")}
                    inputAddonStyle={{ marginLeft: 10, marginTop: 24 }}
                  />
                </div>
                <div className="button-container">
                  <div className="form-content-button" onClick={this.transPpi}>
                    {runBool ? (
                      <span>
                        <Icon type="loading" style={{ marginRight: 5 }} />
                        运行中
                      </span>
                    ) : (
                      "运行"
                    )}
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
                          <SelectColpickComponent
                            selectArr={colorsArr}
                            labelName="点的颜色"
                            selectValue={chartSet.colorLeft}
                            colorType="bg"
                            colorId="color-button-chartSet-symbol"
                            colorBgValue={chartSet.colorRight}
                            selectChange={value =>
                              this.selectChange(value, "colorLeft")
                            }
                            selectColpickStyle={{
                              marginTop: 10,
                              marginBottom: 15
                            }}
                          />
                          <MultiSelectComponent
                            {...{
                              labelName: "点的形状",
                              selectLeftValue: chartSet.symbolLeft,
                              selectRightValue: chartSet.symbolRight,
                              selectLeftArr: colorsArr,
                              selectRightArr: symbolArr,
                              selectContainer: {
                                margin: "30px 0"
                              },
                              selectLeftChange: value =>
                                this.selectChange(value, "symbolLeft"),
                              selectRightChange: value =>
                                this.selectChange(value, "symbolRight"),
                              selectStyle: {
                                marginLeft: 34
                              },
                              selectLeftStyle: {
                                fontWeight: "normal"
                              },
                              selectRightStyle: {
                                fontWeight: "normal"
                              }
                            }}
                          />
                          <MultiSelectComponent
                            {...{
                              labelName: "点的大小",
                              selectLeftValue: chartSet.dotLeft,
                              selectRightValue: chartSet.dotRight,
                              selectLeftArr: colorsArr,
                              selectRightArr: symbolR,
                              selectContainer: {
                                margin: "15px 0"
                              },
                              selectLeftChange: value =>
                                this.selectChange(value, "dotLeft"),
                              selectRightChange: value =>
                                this.selectChange(value, "dotRight"),
                              selectStyle: {
                                marginLeft: 34
                              },
                              selectLeftStyle: {
                                fontWeight: "normal"
                              },
                              selectRightStyle: {
                                fontWeight: "normal"
                              }
                            }}
                          />
                          <SelectComponent
                            selectOptionsArr={lineShapeArr}
                            value={chartSet.lineShape}
                            labelName="线条形状"
                            defaulBool={true}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "lineShape"
                              )
                            }
                          />
                          <SelectComponent
                            defaulBool={true}
                            selectOptionsArr={lineArr}
                            value={chartSet.lineWidth}
                            labelName="线的粗细"
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "chartSet",
                                "lineWidth"
                              )
                            }
                          />
                          <ColpickComponent
                            label_name="线条颜色"
                            bg_color={chartSet.lineColor}
                            color_button="color-button-chartSet-line"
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
                          isValue={true}
                          inputValue={themeSet.main_title}
                          bg_color={themeSet.main_title_color}
                          color_button={"color-button-themeSet-title"}
                          inputChartChange={value =>
                            this.selectChartChange(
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
                      header="标签设置"
                      key="labelSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SlideSwitch
                            labelName="显示标签设置"
                            checked={labelSet.labelBool}
                            switchChange={value => {
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "labelBool"
                              );
                            }}
                            switchContainer={{ marginBottom: 10 }}
                          />
                          <SelectComponent
                            defaulBool={true}
                            selectOptionsArr={fontFamilyArr}
                            value={labelSet.label_font}
                            labelName="字体"
                            disabled={!labelSet.labelBool}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "label_font"
                              )
                            }
                          />
                          <SelectComponent
                            defaulBool={true}
                            selectOptionsArr={fontsizeArr}
                            value={labelSet.label_font_size}
                            labelName="字号"
                            disabled={!labelSet.labelBool}
                            selectChartChange={value =>
                              this.selectChartChange(
                                value,
                                "labelSet",
                                "label_font_size"
                              )
                            }
                          />
                          <ColpickComponent
                            label_name="颜色"
                            disabled={!labelSet.labelBool}
                            bg_color={labelSet.label_font_color}
                            color_button="color-button-labelSet-color"
                          />
                        </div>
                      </div>
                    </Panel>
                    {/* <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel> */}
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
export default PPI;
