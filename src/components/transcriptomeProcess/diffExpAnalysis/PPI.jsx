import $ from "jquery";
import * as d3 from "d3";
import React, { Component } from "react";
import { Tabs, Icon, Collapse, Tooltip, message, Dropdown, Menu } from "antd";
import store from "../../../redux/config/Store";
import { PPI_data } from "../../../utils/collapseData";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle, downloadImg } from "../../../utils/utils";
import TableComponent from "../../common/analysisCommon/TableComponent";
import AnalysisRecordComponent from "../../common/AnalysisRecordComponent";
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
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
// import cytoscape from "cytoscape";
// import euler from "cytoscape-euler";
// import spread from "cytoscape-spread";
// import cola from "cytoscape-cola";
// cytoscape.use(cola);
const { TabPane } = Tabs;
const { Panel } = Collapse;
const scoreRe = /^(0|0\.[0-9]{0,2})$/;

var dataEl = [
  {
    data: {
      id: "glyph9",
      sbgnbbox: {
        x: 1452.639173965406,
        y: 609.3619416544145,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "hexokinase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1111.6287997422921,
      // "y": 1043.3343801499798
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph0",
      sbgnbbox: {
        x: 1351.3490293961959,
        y: 518.9529901384763,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "glucose",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1046.5127267544701,
      // "y": 968.307584024581
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph6",
      sbgnbbox: {
        x: 1358.2854747390154,
        y: 707.9866590968695,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ATP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1203.822207084513,
      // "y": 1026.3604616036287
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph8",
      sbgnbbox: {
        x: 1322.9939787691299,
        y: 614.6878118623499,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1132.6140587341597,
      // "y": 957.4190963606077
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph7",
      sbgnbbox: {
        x: 1239.4852011317887,
        y: 543.2369849876238,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ADP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1215.9574039199272,
      // "y": 928.7615457445613
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph12",
      sbgnbbox: {
        x: 841.6855140740067,
        y: 765.0152660242113,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ADP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 974.101647903414,
      // "y": 545.2610826823577
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph13",
      sbgnbbox: {
        x: 1019.5908382748769,
        y: 841.6087025848726,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ATP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 890.0442883049725,
      // "y": 553.7120264723198
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph1",
      sbgnbbox: {
        x: 1231.2768042260652,
        y: 673.2683218469676,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "glucose 6P",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1108.875457801557,
      // "y": 868.436986054209
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph2",
      sbgnbbox: {
        x: 1039.8995038336504,
        y: 730.180116446269,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "fructose 6P",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1008.6750452651474,
      // "y": 708.552003598157
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph15",
      sbgnbbox: {
        x: 569.5498472077387,
        y: 506.89980858075364,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "triose-P isomerase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 617.029138744985,
      // "y": 848.501397371728
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph3",
      sbgnbbox: {
        x: 903.0347368937041,
        y: 654.3308627056822,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "fructose 1,6P",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // 	"x": 851.216930621302,
      // 	"y": 659.3455292277927
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph17",
      sbgnbbox: {
        x: 1195.6310733031135,
        y: 820.9504141631944,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "glucose-6P isomerase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1162.0418672015658,
      // "y": 741.0348588027871
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph10",
      sbgnbbox: {
        x: 1141.2404374322139,
        y: 732.3190922346248,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1081.9750202500586,
      // "y": 780.8279586001831
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph19",
      sbgnbbox: {
        x: 893.1427762830865,
        y: 856.2695126662625,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "phospho fructokinase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 1029.7198381214419,
      // "y": 614.5224738923926
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph11",
      sbgnbbox: {
        x: 939.3335184518824,
        y: 758.3699048922733,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 943.146420879508,
      // "y": 630.666279523552
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph18",
      sbgnbbox: {
        x: 770.4114528170364,
        y: 659.2220219290564,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "adolase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 824.0970607627087,
      // "y": 764.0543961152389
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph16",
      sbgnbbox: {
        x: 818.0111009023315,
        y: 564.8072603606723,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 759.5059724746263,
      // "y": 691.5421746456727
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph22",
      sbgnbbox: {
        x: 651.1292498357636,
        y: 314.1387423188818,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "GAPDH",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 594.961345615772,
      // "y": 522.0417541748872
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph4",
      sbgnbbox: {
        x: 792.0076145303351,
        y: 454.0225025614517,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "GA-3P",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 662.4787847243726,
      // "y": 675.2298760333642
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph23",
      sbgnbbox: {
        x: 704.0937009722281,
        y: 398.0421081673902,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "Pi",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 487.61615672751157,
      // "y": 603.1522856700377
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph24",
      sbgnbbox: {
        x: 809.2974819306742,
        y: 231.7141323534711,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "NAD",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 658.8451631465821,
      // "y": 581.7001108988744
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph25",
      sbgnbbox: {
        x: 890.826951363933,
        y: 299.74915938409947,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "H+",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 570.6960738862647,
      // "y": 695.0552734751661
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph20",
      sbgnbbox: {
        x: 786.2625869125006,
        y: 331.67766378118495,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 574.1924371366047,
      // "y": 608.9484231821531
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph26",
      sbgnbbox: {
        x: 879.2981049664311,
        y: 389.27232563593486,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "NADH",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 498.3807896892781,
      // "y": 676.3002940106064
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph35",
      sbgnbbox: {
        x: 627.088268638501,
        y: 40.089848876876886,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "PGK1",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 366.9139970586849,
      // "y": 373.97753053557665
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph36",
      sbgnbbox: {
        x: 329.6761506918384,
        y: 187.20503497360494,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "PG mutase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 518.0977549165863,
      // "y": 208.1526848145961
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph37",
      sbgnbbox: {
        x: 155.12947729633356,
        y: 379.5263531900425,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "enolase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 276.26023607062757,
      // "y": 30.23957832428289
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph38",
      sbgnbbox: {
        x: 70.13952165372024,
        y: 581.2691021233562,
        w: "120.0",
        h: "60.0"
      },
      sbgnclass: "macromolecule",
      sbgnlabel: "pyruvate kinase",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 46.7377473535056,
      // "y": 221.32608736564873
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph21",
      sbgnbbox: {
        x: 713.4639263718316,
        y: 229.06355211274115,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "1,3 BPG",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 509.1755542479159,
      // "y": 522.729824186122
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph42",
      sbgnbbox: {
        x: 523.848994074475,
        y: 108.47701882803744,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ADP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 350.07213069459794,
      // "y": 452.7584448470666
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph41",
      sbgnbbox: {
        x: 718.966532806447,
        y: 116.46683749236911,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ATP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 393.95194752466443,
      // "y": 522.9647654134311
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph31",
      sbgnbbox: {
        x: 621.3138039842713,
        y: 145.7168752444793,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 438.0668040542705,
      // "y": 442.95464186544984
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph27",
      sbgnbbox: {
        x: 525.2099120385327,
        y: 210.92542274858295,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "3 PG",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 454.4439329861533,
      // "y": 350.04938066829175
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph32",
      sbgnbbox: {
        x: 426.3492127437995,
        y: 257.85665030680025,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 441.2359462445837,
      // "y": 258.7282268796613
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph28",
      sbgnbbox: {
        x: 346.30926488002945,
        y: 344.4562152937847,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "2 PG",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 372.31110615353043,
      // "y": 184.18232597220754
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph43",
      sbgnbbox: {
        x: 363.54724181648487,
        y: 486.5705174517715,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "H2O",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 371.5247035618821,
      // "y": 54.69545105135097
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph33",
      sbgnbbox: {
        x: 276.2797233955059,
        y: 435.0423711483709,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 297.7083812604981,
      // "y": 115.15768260374307
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph29",
      sbgnbbox: {
        x: 227.86139816113416,
        y: 531.824141876398,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "PEP",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 207.6181191900656,
      // "y": 133.0100900216337
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph39",
      sbgnbbox: {
        x: 104.77693104995387,
        y: 691.8382969303054,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ADP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 141.00971206745135,
      // "y": 234.3348651165328
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph40",
      sbgnbbox: {
        x: 292.039416141131,
        y: 643.4009391289965,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "ATP",
      sbgnstatesandinfos: [],
      sbgnclonemarker: true,
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 30.97156154365922,
      // "y": 130.21288019568124
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph34",
      sbgnbbox: {
        x: 193.8304385062596,
        y: 632.9540034207419,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 117.02555107387298,
      // "y": 150.35691534513978
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph30",
      sbgnbbox: {
        x: 205.4745704273754,
        y: 733.5181650652648,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "pyruvate",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 106.29438061983728,
      // "y": 64.01880644701862
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph14",
      sbgnbbox: {
        x: 695.1248473196924,
        y: 482.8828321494848,
        w: "20.0",
        h: "20.0"
      },
      sbgnclass: "process",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 650.3790180209226,
      // "y": 765.6355043481531
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "glyph5",
      sbgnbbox: {
        x: 721.6687687330186,
        y: 570.3868893775194,
        w: "60.0",
        h: "60.0"
      },
      sbgnclass: "simple chemical",
      sbgnlabel: "DHA-P",
      sbgnstatesandinfos: [],
      ports: []
    },
    position: {
      x: 0,
      y: 0
      // "x": 733.3264274516343,
      // "y": 775.4141282148644
    },
    group: "nodes",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e22",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph9",
      target: "glyph8",
      portsource: "glyph9",
      porttarget: "glyph8"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e23",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph0",
      target: "glyph8",
      portsource: "glyph0",
      porttarget: "glyph8"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e24",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph8",
      target: "glyph1",
      portsource: "glyph8",
      porttarget: "glyph1"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e25",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph6",
      target: "glyph8",
      portsource: "glyph6",
      porttarget: "glyph8"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e26",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph8",
      target: "glyph7",
      portsource: "glyph8",
      porttarget: "glyph7"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e27",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph11",
      target: "glyph12",
      portsource: "glyph11",
      porttarget: "glyph12"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e28",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph13",
      target: "glyph11",
      portsource: "glyph13",
      porttarget: "glyph11"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e29",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph1",
      target: "glyph10",
      portsource: "glyph1",
      porttarget: "glyph10"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e30",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph10",
      target: "glyph2",
      portsource: "glyph10",
      porttarget: "glyph2"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e31",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph2",
      target: "glyph11",
      portsource: "glyph2",
      porttarget: "glyph11"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e32",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph11",
      target: "glyph3",
      portsource: "glyph11",
      porttarget: "glyph3"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e33",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph14",
      target: "glyph4",
      portsource: "glyph14",
      porttarget: "glyph4"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e34",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph15",
      target: "glyph14",
      portsource: "glyph15",
      porttarget: "glyph14"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e35",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph3",
      target: "glyph16",
      portsource: "glyph3",
      porttarget: "glyph16"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e36",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph16",
      target: "glyph5",
      portsource: "glyph16",
      porttarget: "glyph5"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e37",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph16",
      target: "glyph4",
      portsource: "glyph16",
      porttarget: "glyph4"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e38",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph17",
      target: "glyph10",
      portsource: "glyph17",
      porttarget: "glyph10"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e39",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph19",
      target: "glyph11",
      portsource: "glyph19",
      porttarget: "glyph11"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e40",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph18",
      target: "glyph16",
      portsource: "glyph18",
      porttarget: "glyph16"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e41",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph22",
      target: "glyph20",
      portsource: "glyph22",
      porttarget: "glyph20"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e42",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph4",
      target: "glyph20",
      portsource: "glyph4",
      porttarget: "glyph20"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e43",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph20",
      target: "glyph21",
      portsource: "glyph20",
      porttarget: "glyph21"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e44",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph23",
      target: "glyph20",
      portsource: "glyph23",
      porttarget: "glyph20"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e45",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph24",
      target: "glyph20",
      portsource: "glyph24",
      porttarget: "glyph20"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e46",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph20",
      target: "glyph25",
      portsource: "glyph20",
      porttarget: "glyph25"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e47",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph20",
      target: "glyph26",
      portsource: "glyph20",
      porttarget: "glyph26"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e48",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph35",
      target: "glyph31",
      portsource: "glyph35",
      porttarget: "glyph31"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e49",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph36",
      target: "glyph32",
      portsource: "glyph36",
      porttarget: "glyph32"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e50",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph37",
      target: "glyph33",
      portsource: "glyph37",
      porttarget: "glyph33"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e51",
      sbgnclass: "catalysis",
      sbgncardinality: 0,
      source: "glyph38",
      target: "glyph34",
      portsource: "glyph38",
      porttarget: "glyph34"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e52",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph21",
      target: "glyph31",
      portsource: "glyph21",
      porttarget: "glyph31"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e53",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph42",
      target: "glyph31",
      portsource: "glyph42",
      porttarget: "glyph31"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e54",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph31",
      target: "glyph41",
      portsource: "glyph31",
      porttarget: "glyph41"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e55",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph31",
      target: "glyph27",
      portsource: "glyph31",
      porttarget: "glyph27"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e56",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph27",
      target: "glyph32",
      portsource: "glyph27",
      porttarget: "glyph32"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e57",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph32",
      target: "glyph28",
      portsource: "glyph32",
      porttarget: "glyph28"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e58",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph28",
      target: "glyph33",
      portsource: "glyph28",
      porttarget: "glyph33"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e59",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph33",
      target: "glyph43",
      portsource: "glyph33",
      porttarget: "glyph43"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e60",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph33",
      target: "glyph29",
      portsource: "glyph33",
      porttarget: "glyph29"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e61",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph29",
      target: "glyph34",
      portsource: "glyph29",
      porttarget: "glyph34"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e62",
      sbgnclass: "consumption",
      sbgncardinality: 0,
      source: "glyph39",
      target: "glyph34",
      portsource: "glyph39",
      porttarget: "glyph34"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e63",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph34",
      target: "glyph40",
      portsource: "glyph34",
      porttarget: "glyph40"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e64",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph34",
      target: "glyph30",
      portsource: "glyph34",
      porttarget: "glyph30"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  },
  {
    data: {
      id: "e65",
      sbgnclass: "production",
      sbgncardinality: 0,
      source: "glyph14",
      target: "glyph5",
      portsource: "glyph14",
      porttarget: "glyph5"
    },
    position: {
      x: 0,
      y: 0
    },
    group: "edges",
    removed: false,
    selected: false,
    selectable: true,
    locked: false,
    grabbable: true,
    classes: ""
  }
];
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
  rarray.sort(function(a, b) {
    // 字符串排序
    return b.group.localeCompare(a.group);
  });
  rarray.forEach((item, index) => {
    arr.push({
      name: item.group,
      value: item.group,
      size: 1,
      symbol: "circle",
      color: index ? "#3A4892" : "#ED0000"
    });
  });
  return arr;
};
const chartSet = {
  colorLeft: "up",
  colorRight: "#ED0000",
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
        // {
        //   name: "up",
        //   value: "up",
        //   size: 1,
        //   symbol: "circle",
        //   color: "#3A4892"
        // },
        // {
        //   name: "Down",
        //   value: "Down",
        //   size: 1,
        //   symbol: "circle",
        //   color: "#ED0000"
        // }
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
    // var cy = cytoscape({
    //   container: $("#container-network"),
    //   layout: {
    //     name: "cola"
    //   },
    //   elements: dataEl
    // });

    this.container = document.querySelector("#container-network");
    this.minWidth = this.container.clientWidth;
    this.PPIGroup({
      project_id: this.project_id
    });
    this.statsRlist();
    $(window).bind("resize", this.resizeFn);
  }
  componentWillUnmount() {
    $(window).unbind("resize", this.resizeFn);
    clearTimeout(this.timer);
    clearTimeout(this.timerTitle);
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
              colorsArr: transArrayByName(
                data.res.json_data.plot_data[params.compare_group].nodes,
                "group"
              ),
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
              if (data.res.json_data.plot_data[params.compare_group].messages) {
                message.warning(
                  data.res.json_data.plot_data[params.compare_group].messages
                );
                return;
              }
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
        if (data.code === 2000) {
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
                <span style={{ marginLeft: -25 }}>
                  记录号为：{data.rnumber}
                </span>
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
        } else {
          message.error(data.message);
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
        if (this.state.nodesArr.length) {
          this.drawFn();
        }
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 画图
  drawFn = () => {
    d3.select("#svg-network").remove();
    d3.select(".tooltip-network-ppi").remove();
    let {
      width,
      height,
      chartSet,
      themeSet,
      labelSet,
      colorsArr,
      nodesArr,
      linksArr,
      compare_group
    } = this.state;
    // if (!nodesArr.length || !linksArr.length) {
    //   message.warn(`${compare_group}比较组别暂无数据！`);
    //   return;
    // }
    if (!nodesArr.length || !linksArr.length) return;
    let nodes = JSON.parse(JSON.stringify(nodesArr));
    let links = JSON.parse(JSON.stringify(linksArr));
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

    const g = svg.append("g").attr("class", "everything");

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
    g.append("text")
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
      .nodes(nodes)
      .force(
        "link",
        d3.forceLink().id(d => d.id)
      )
      .force(
        "charge",
        d3.forceManyBody().strength(-0.5)
        // .distanceMax(15)
      )
      .force("collide", d3.forceCollide())
      .force("center", d3.forceCenter(width / 2, height / 2))
      // .force("center", d3.forceCenter(width / 2, (height - tHeight) / 2))

      .on("tick", ticked);

    simulation.force("collide").strength(1);
    simulation.force("link").links(links);

    let link = g
      .selectAll("line")
      .data(links)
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

    let node = g
      .selectAll(".node-network-ppi")
      .data(nodes)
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
          .html("Name: " + d.id + "<p/>group: " + d.group)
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
      // .on("mouseout.fade2", console.log("linkedByIndex"))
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
      .attr("visibility", labelSet.labelBool ? "visible" : "hidden");

    var zoom_handler = d3.zoom().on("zoom", zoom_actions);

    zoom_handler(svg);

    const R = 6;
    function ticked() {
      link
        .attr("x1", d => {
          return d.source.x;
          // let R = Math.ceil(
          //   d3
          //     .selectAll(`.symbol-network-ppi-${d.source.group}`)
          //     .node()
          //     .getBBox().width / 2
          // );
          // return d.source.x >= width - R
          //   ? width - R
          //   : d.source.x <= R
          //   ? R
          //   : d.source.x;
        })
        .attr("y1", d => {
          return d.source.y;
          // return d.source.y + tHeight;
          // let R = Math.ceil(
          //   d3
          //     .selectAll(`.symbol-network-ppi-${d.source.group}`)
          //     .node()
          //     .getBBox().width / 2
          // );
          // return d.source.y >= height - R - tHeight
          //   ? height - R - tHeight
          //   : d.source.y <= R
          //   ? R
          //   : d.source.y;
        })
        .attr("x2", d => {
          return d.target.x;
          // let R = Math.ceil(
          //   d3
          //     .selectAll(`.symbol-network-ppi-${d.source.group}`)
          //     .node()
          //     .getBBox().width / 2
          // );
          // return d.target.x >= width - R
          //   ? width - R
          //   : d.target.x <= R
          //   ? R
          //   : d.target.x;
        })
        .attr("y2", d => {
          return d.target.y;
          // return d.target.y + tHeight;
          // let R = Math.ceil(
          //   d3
          //     .selectAll(`.symbol-network-ppi-${d.source.group}`)
          //     .node()
          //     .getBBox().width / 2
          // );
          // return d.target.y >= height - R - tHeight
          //   ? height - R - tHeight
          //   : d.target.y <= R
          //   ? R
          //   : d.target.y;
        });

      node.attr("transform", d => {
        // let R = d3.selectAll(`.symbol-network-ppi-${d.group}`).node()
        //   ? Math.ceil(
        //       d3
        //         .selectAll(`.symbol-network-ppi-${d.group}`)
        //         .node()
        //         .getBBox().width / 2
        //     )
        //   : 4;
        return `translate(${
          d.x
          // d.x >= width - R ? width - R : d.x <= R ? R : d.x
        },${
          d.y
          // d.y + tHeight
          // d.y >= height - R - tHeight
          //   ? height - R - tHeight
          //   : d.y <= R
          //   ? R
          //   : d.y
        })`;
      });
    }

    function dragstarted(d) {
      // if (!d3.event.active) simulation.alpha(0.3).restart();
      if (!d3.event.active) simulation.alphaTarget(0.0015).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(d) {
      d.fx = d3.event.x;
      d.fy = d3.event.y;
      // let R = Math.ceil(
      //   d3
      //     .selectAll(`.symbol-network-ppi-${d.group}`)
      //     .node()
      //     .getBBox().width / 2
      // );
      // d.fx =
      //   d3.event.x >= width - R ? width - R : d3.event.x <= R ? R : d3.event.x;

      // d.fy =
      //   d3.event.y >= height - R - tHeight
      //     ? height - R - tHeight
      //     : d3.event.y <= R
      //     ? R
      //     : d3.event.y;
    }

    function dragended(d) {
      if (!d3.event.active) simulation.alphaTarget(0);
    }

    function zoom_actions() {
      g.attr("transform", d3.event.transform);
    }
    function releasenode(d) {
      d.fx = null;
      d.fy = null;
    }

    const linkedByIndex = {};
    links.forEach(d => {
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
              d3.select(`.legend-network-ppi-${chartSet.colorLeft}`).attr(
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
          d3
            .symbol()
            .type(symbolIcon[value])
            .size(realR[colorsArr[index].size])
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
        (item, index) => item.name === chartSet.dotLeft
      );
      colorsArr[index].size = value;
      if (nodesArr.length) {
        d3.selectAll(`.symbol-network-ppi-${chartSet.dotLeft}`).attr(
          "d",
          d3
            .symbol()
            .type(symbolIcon[colorsArr[index].symbol])
            .size(realR[value])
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
          // this.drawFn();
          if (type === "font") {
            d3.select(".theme-network-ppi").attr("font-family", value);
          } else {
            d3.select(".theme-network-ppi").attr("font-size", value);
          }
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
    this.setState(
      {
        chartSet,
        themeSet,
        labelSet
      },
      () => {
        if (nodesArr.length && name === "main_title") {
          this.setState({
            updateTitle: true
          });
          clearTimeout(this.timerTitle);
          this.timerTitle = setTimeout(() => {
            clearTimeout(this.timerTitle);
            if (this.state.updateTitle) {
              this.drawFn();
            }
            this.setState({
              updateTitle: false
            });
          }, 500);
        }
      }
    );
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
    if (!this.state.nodesArr.length) {
      message.error("暂无数据！");
      return;
    }
    const svg = document.querySelector(".svg-network");
    if (!svg) return;
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    downloadImg(
      svg,
      "蛋白网络互作分析",
      type,
      width,
      height,
      handleFetchPostJson,
      message
    );
  };

  storageButton = () => {
    const svg = document.querySelector(".svg-network");
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (svg == null) {
      message.info("存入报告失败");
      return;
    }
    const xml = new XMLSerializer().serializeToString(svg);
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: this.state.recordValue,
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: {
        source: xml,
        prefix: this.state.compare_group,
        size: [width, height]
      },
      method: "add_svg"
    };
    storageRequest(params);
  };

  resizeChange = bool => {
    const { nodesArr } = this.state;
    this.setState(
      {
        width: bool ? this.container.clientWidth : this.minWidth,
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
        this.resizeChange(value);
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
      <Menu style={{ maxHeight: 200, overflow: "auto" }}>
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
      colorsArr,
      compare_group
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
          firstTitle="表达差异分析"
          secondTitle="蛋白网络互作分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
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
                          minWidth: 100,
                          paddingLeft: 5,
                          paddingRight: 5,
                          justifyContent: "space-around",
                          cursor: "pointer"
                        }}
                        className={`${compare_group ? "" : " hide"}`}
                      >
                        {/* <IconFont
                          icon="icon-image"
                          style={{ marginRight: "5px" }}
                        /> */}
                        <span>{compare_group}</span>
                        <Icon
                          type="down"
                          style={{
                            marginBottom: -3,
                            fontSize: 12,
                            marginLeft: 10
                          }}
                        />
                      </div>
                    </Dropdown>
                  </div>
                  <div
                    id="container-network"
                    style={{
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
                  <CollapseComponent collapseData={PPI_data} isTrans={true} />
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
