import React, { Component } from "react";
import {
  Input,
  Select,
  message,
  Radio,
  Menu,
  Dropdown,
  Icon,
  Slider,
  Checkbox
} from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentDensity from "../common/plotCommon/UploadfileComponentDensity";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import SortContainerChecked from "../common/analysisCommon/SortContainerChecked";
import arrayMove from "array-move";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  coloArr,
  heatMapcoloArr
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  ChartSet,
  ParameterSet,
  ThemeMainSet,
  BorderSet,
  XaxisMainSet,
  YaxisMainSet,
  XaxisBorderSet,
  YaxisBorderSet,
  LegendSet
} from "../common/plotCommon/SetComponent";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization
} from "../../utils/tableMethods";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import Zmage from "react-zmage";
import "../../style/flowerplot";
const { Option } = Select;
const fontsize_list = [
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
const font_list_image = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "Helvetica", value: "Helvetica" },
  { name: "宋体", value: "SimSun" },
  { name: "黑体", value: "SimHei" }
];

const styleArr = ["darkgrid", "whitegrid", "dark", "white", "ticks"];
const paletteArr = ["deep", "muted", "bright", "pastel", "dark", "colorblind"];

class DensityMap extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      tab: -1,
      submitState: 0,
      updateState: 0,
      project_path: "",
      cloudFile: false,
      error: "",
      columns: [],
      data: [],
      uploadState: false,
      plot_file_path: "",
      isFontweight: false,
      downloadUrl: "",
      fileState: 0,
      select: false,

      graphState: false,
      parameterState: false,
      themeMainState: false,
      borderState: false,
      xaxisMainState: false,
      yaxisMainState: false,
      xaxisBorderState: false,
      yaxisBorderState: false,
      legendState: false,

      color_main_scatter: "seventh_color",
      color_border_scatter: "seventh_color",

      color_main_kde: "seventh_color",
      color_border_kde: "seventh_color",

      color_main_hist: "third_color",
      color_border_hist: "seventh_color",

      color_main_reg: "seventh_color",
      color_border_reg: "seventh_color",

      color_main_hex: "third_color",
      color_border_hex: "seventh_color",

      chartParam: {
        kind: "kde",
        palette: "bright",
        style: "ticks",
        height: "8",
        space: "0.3",
        ratio: "6",
        hue_order: []
      },
      themeMainParam: {
        alpha: 0.5,
        scatterMain: {
          palette: "Accent",
          color: "#000000",
          s: "10",
          marker: "*"
        },
        kdeMain: {
          fill: true,
          levels: "5",
          palette: "Accent",
          color: "#000000",
          bw_method: "5",
          bw_adjust: "5"
        },
        histMain: {
          bins: "5",
          log_scale: true,
          palette: "Accent",
          color: "#000000"
        },
        regMain: {
          s: "5",
          marker: "*",
          color: "#000000",
          ci: "5",
          logx: true,
          fill: true
        },
        hexMain: {
          gridsize: "4,6",
          bins: "5",
          xscale: "linear",
          yscale: "linear",
          cmap: "Accent",
          color: "#000000"
        }
      },
      borderParam: {
        alpha: 0.5,
        marginal_ticks: true,
        scatterBorder: {
          palette: "Accent",
          color: "#000000",
          fill: true
        },
        kdeBorder: {
          palette: "Accent",
          color: "#000000",
          fill: true
        },
        histBorder: {
          palette: "Accent",
          color: "#000000",
          kde: true,
          bins: "5",
          multiple: "stack",
          element: "bars",
          fill: true
        },
        regBorder: {
          kde: true,
          bins: "5",
          multiple: "stack",
          element: "bars",
          color: "#000000",
          fill: true
        },
        hexBorder: {
          kde: true,
          bins: "5",
          multiple: "stack",
          element: "bars",
          color: "#000000",
          fill: true
        }
      },
      parameterParam: {},
      xaxisMainParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_fontsize: "12",
        x_title_fontcolor: "#000000",
        x_label_font: "Arial",
        x_label_fontsize: "12",
        x_label_fontcolor: "#000000",
        x_label_fontrotation: "0"
      },
      yaxisMainParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_fontsize: "12",
        y_title_fontcolor: "#000000",
        y_label_font: "Arial",
        y_label_fontsize: "12",
        y_label_fontcolor: "#000000",
        y_label_fontrotation: "0"
      },
      xaxisBorderParam: {
        x_label_font: "Arial",
        x_label_fontsize: "12",
        x_label_fontcolor: "#000000",
        x_label_fontrotation: "0"
      },
      yaxisBorderParam: {
        y_label_font: "Arial",
        y_label_fontsize: "12",
        y_label_fontcolor: "#000000",
        y_label_fontrotation: "0"
      },
      legendParam: {
        title: "",
        pos: "0",
        title_font: "Arial",
        title_fontsize: "13",
        label_font: "Arial",
        label_fontsize: "12"
      },
      iconSelectedArr: [
        {
          icon: "icon-g_scatter",
          iconActive: "icon-scatter",
          name: "scatter",
          disabled: false
        },
        {
          icon: "icon-g_hist",
          iconActive: "icon-hist",
          name: "hist",
          disabled: false
        },
        {
          icon: "icon-g_hex",
          iconActive: "icon-hex",
          name: "hex",
          disabled: false
        },
        {
          icon: "icon-g_kde",
          iconActive: "icon-kde",
          name: "kde"
        },
        {
          icon: "icon-g_reg",
          iconActive: "icon-reg",
          name: "reg",
          disabled: false
        }
      ],
      selected: [false, false, false, true, false],

      iconSelectedRegBarBorderArr: [
        {
          icon: "icon-g_fill",
          iconActive: "icon-fill",
          name: "fill",
          disabled: false
        },
        {
          icon: "icon-g_stack",
          iconActive: "icon-stack",
          name: "stack"
        },
        {
          icon: "icon-g_dodge",
          iconActive: "icon-dodge",
          name: "dodge",
          disabled: false
        }
      ],
      selectedRegBarBorder: [false, true, false],

      iconSelectedRegElementBorderArr: [
        {
          icon: "icon-g_bars",
          iconActive: "icon-bars",
          name: "bars"
        },
        {
          icon: "icon-g_step",
          iconActive: "icon-step",
          name: "step",
          disabled: false
        },
        {
          icon: "icon-g_poly",
          iconActive: "icon-poly",
          name: "poly",
          disabled: false
        }
      ],
      selectedRegElementBorder: [true, false, false],

      iconSelectedHexBarBorderArr: [
        {
          icon: "icon-g_fill",
          iconActive: "icon-fill",
          name: "fill",
          disabled: false
        },
        {
          icon: "icon-g_stack",
          iconActive: "icon-stack",
          name: "stack"
        },
        {
          icon: "icon-g_dodge",
          iconActive: "icon-dodge",
          name: "dodge",
          disabled: false
        }
      ],
      selectedHexBarBorder: [false, true, false],

      iconSelectedHexElementBorderArr: [
        {
          icon: "icon-g_bars",
          iconActive: "icon-bars",
          name: "bars"
        },
        {
          icon: "icon-g_step",
          iconActive: "icon-step",
          name: "step",
          disabled: false
        },
        {
          icon: "icon-g_poly",
          iconActive: "icon-poly",
          name: "poly",
          disabled: false
        }
      ],
      selectedHexElementBorder: [true, false, false],

      iconSelectedHistBarBorderArr: [
        {
          icon: "icon-g_fill",
          iconActive: "icon-fill",
          name: "fill",
          disabled: false
        },
        {
          icon: "icon-g_stack",
          iconActive: "icon-stack",
          name: "stack"
        },
        {
          icon: "icon-g_dodge",
          iconActive: "icon-dodge",
          name: "dodge",
          disabled: false
        }
      ],
      selectedHistBarBorder: [false, true, false],

      iconSelectedHistElementBorderArr: [
        {
          icon: "icon-g_bars",
          iconActive: "icon-bars",
          name: "bars"
        },
        {
          icon: "icon-g_step",
          iconActive: "icon-step",
          name: "step",
          disabled: false
        },
        {
          icon: "icon-g_poly",
          iconActive: "icon-poly",
          name: "poly",
          disabled: false
        }
      ],
      selectedHistElementBorder: [true, false, false],
      group: "none",

      checkedList: [],
      plainOptions: [],
      indeterminate: false,
      checkAll: true,
      index: []
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("DensityMap")) {
      // const plot = JSON.parse(storageFn("DensityMap"));
      // const selected = this.state.selected;
      // const typeArr = ["scatter", "hist", "hex", "kde", "reg"];
      // typeArr.forEach((item, index) => {
      //   if (item == plot.chartParam.kind) {
      //     selected[index] = true;
      //   } else {
      //     selected[index] = false;
      //   }
      // });
      // this.setState({
      //   chartParam: plot.chartParam,
      //   ...plot.submit,
      //   ...plot.other,
      //   updateState: 2,
      //   selected: selected,
      //   project_id: plot.project_id
      // });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn(false);
      }
    }
  }

  selectGroup = value => {
    this.setState(
      {
        group: value
      },
      () => {
        this.colorSelectWrap();
        let themeMainParam = this.state.themeMainParam;
        if (value == "false") {
          themeMainParam.hexMain.cmap = "#000000";
        } else if (value == "true") {
          themeMainParam.hexMain.cmap = "Accent";
        }
        this.setState({
          themeMainParam: themeMainParam
        });
      }
    );
  };

  previewData = project_id => {
    // storageFn("tab", 1);
    // this.chartOpen = true;
    // let { chartParam, themeParam } = this.state;
    // let param = {
    //   chartParam: chartParam,
    //   themeParam: themeParam,
    // };
    // handleFetchPostJson("/plottool/cor_preview/", {
    //   project_id: project_id
    // }).then(res => {
    //   if (res.data.code === 2000) {
    //     let resource = res.data;
    //     let plot_file_path = resource.input_data.data_path;
    //     let table = dataReorganization(resource.input_data.show_data);
    //     let project_path = resource.result_data.png.preview;
    //     const download_obj = { png: "", pdf: "", table: "" };
    //     download_obj["pdf"] = resource.result_data.pdf.down_url;
    //     download_obj["png"] = resource.result_data.png.down_url;
    //     download_obj["table"] = resource.result_data.zip.down_url;
    //     for (let key in resource.param_data) {
    //       let value = resource.param_data[key];
    //       if (chartParam.hasOwnProperty(key)) {
    //         param["chartParam"][key] = value;
    //       }
    //     }
    //     const selected = this.state.selected;
    //     const typeArr = ["scatter", "hist", "hex", "kde", "reg"]
    //     typeArr.forEach((item, index) => {
    //       if (item == resource.param_data.kind) {
    //         selected[index] = true;
    //       } else {
    //         selected[index] = false;
    //       }
    //     });
    //     this.setState(
    //       {
    //         ...param,
    //         isFontweight: true,
    //         plot_file_path: plot_file_path,
    //         data: table.data,
    //         columns: table.columns,
    //         project_path: project_path + "?random=" + new Date().toUTCString(),
    //         selected: selected,
    //         download_obj: download_obj,
    //         submitState: 2,
    //         updateState: 2,
    //         tab: 1,
    //         project_id: this.props.location.state.project_id
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   }
    // });
  };
  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              uploadState: false,
              error: ""
            });
          }, 3000);
        }
      );
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("DensityMap");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/dens_sample/").then(res => {
      if (res.data.code === 2000) {
        let group = "none";
        let groupList = [];
        const data = res.data.file_data;
        const dataSource = dataReorganization(data.show_data);
        const download_obj = { png: "", pdf: "" };
        download_obj["pdf"] = res.data.plot_data.pdf;
        download_obj["png"] = res.data.plot_data.png;
        if (data.show_data[0][0] == "species") {
          group = "true";
        }
        data.show_data.forEach(item => {
          groupList.push(item[0]);
        });
        groupList.shift();
        let newGroupList = [...new Set(groupList)];
        let plainOptions = [],
          checkedList = [];
        newGroupList.forEach(item => {
          let obj = {};
          obj["name"] = item;
          obj["checked"] = true;
          plainOptions.push(obj);
          checkedList.push(obj);
        });
        this.setState({
          plot_file_path: data.data_path,
          downloadUrl: data.data_path,
          isFontweight: isFontweight,
          columns: dataSource.columns,
          data: dataSource.data,
          error: "",
          submitState: 0,
          group: group,
          project_path:
            res.data.plot_data.png + "?random=" + new Date().toUTCString(),
          download_obj: download_obj,
          checkedList: checkedList,
          plainOptions: plainOptions
        });
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  diagramFn = name => {
    if (!storageFn("token")) return false;
    const {
      graphState,
      themeMainState,
      parameterState,
      borderState,
      xaxisMainState,
      yaxisMainState,
      xaxisBorderState,
      yaxisBorderState,
      legendState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "themeMain":
        this.setState({
          themeMainState: !themeMainState
        });
        break;
      case "parameter":
        this.setState({
          parameterState: !parameterState
        });
        break;
      case "border":
        this.setState({
          borderState: !borderState
        });
        break;
      case "xaxisMain":
        this.setState({
          xaxisMainState: !xaxisMainState
        });
        break;
      case "yaxisMain":
        this.setState({
          yaxisMainState: !yaxisMainState
        });
        break;
      case "xaxisBorder":
        this.setState({
          xaxisBorderState: !xaxisBorderState
        });
        break;
      case "yaxisBorder":
        this.setState({
          yaxisBorderState: !yaxisBorderState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  checkElementChange = (e, name) => {
    const { checkedList, plainOptions } = this.state;
    const checked = e.target.checked;
    let checkedNum = 0,
      checkedArr = [];
    checkedList.forEach(item => {
      if (item.name == name) {
        item.checked = checked;
      }
    });
    checkedList.forEach(item => {
      if (item.checked == true) {
        checkedArr.push(item.name);
      }
    });
    checkedNum = checkedArr.length;
    this.setState({
      checkedList: checkedList,
      indeterminate: checkedNum < plainOptions.length,
      checkAll: checkedNum === plainOptions.length
    });
  };

  onCheckAllChange = e => {
    const { checkedList } = this.state;
    checkedList.forEach(item => {
      if (e.target.checked) {
        item.checked = true;
      } else {
        item.checked = false;
      }
    });
    this.setState({
      checkedList: checkedList,
      checkAll: e.target.checked,
      indeterminate: false
    });
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    this.setState({
      checkedList: arrayMove(this.state.checkedList, oldIndex, newIndex),
      index: arrayMove(this.state.checkedList, oldIndex, newIndex)
    });
  };

  formValueChange = (value, name, param, contentsParam) => {
    const {
      chartParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      legendParam,
      themeMainParam,
      borderParam
    } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
    } else if (param == "xaxisMainParam") {
      xaxisMainParam[name] = value;
    } else if (param == "yaxisMainParam") {
      yaxisMainParam[name] = value;
    } else if (param == "xaxisBorderParam") {
      xaxisBorderParam[name] = value;
    } else if (param == "yaxisBorderParam") {
      yaxisBorderParam[name] = value;
    } else if (param == "legendParam") {
      legendParam[name] = value;
    } else if (param == "themeMainParam") {
      if (name == "gridsize_first") {
        themeMainParam[contentsParam]["gridsize"] = `${value},${
          themeMainParam[contentsParam]["gridsize"].split(",")[1]
        }`;
      } else if (name == "gridsize_second") {
        themeMainParam[contentsParam]["gridsize"] = `${
          themeMainParam[contentsParam]["gridsize"].split(",")[0]
        },${value}`;
      } else {
        themeMainParam[contentsParam][name] = value;
      }
    } else {
      borderParam[contentsParam][name] = value;
    }
    this.setState({
      chartParam: chartParam,
      xaxisMainParam: xaxisMainParam,
      yaxisMainParam: yaxisMainParam,
      xaxisBorderParam: xaxisBorderParam,
      yaxisBorderParam: yaxisBorderParam,
      legendParam: legendParam,
      themeMainParam: themeMainParam,
      borderParam: borderParam
    });
  };

  transparencyChange = (value, name, param) => {
    const { themeMainParam, borderParam } = this.state;
    if (param == "themeMainParam") {
      themeMainParam[name] = value;
    } else {
      borderParam[name] = value;
    }
    this.setState({
      themeMainParam: themeMainParam,
      borderParam: borderParam
    });
    // this.updateFn();
  };

  plotStyleFn = (name, e, param, contentsParam) => {
    const { borderParam, themeMainParam } = this.state;
    if (contentsParam) {
      if (param == "borderParam") {
        borderParam[contentsParam][name] = e.target.checked;
      } else {
        themeMainParam[contentsParam][name] = e.target.checked;
      }
    } else {
      if (param == "borderParam") {
        borderParam[name] = e.target.checked;
      }
    }
    this.setState({
      borderParam: borderParam,
      themeMainParam: themeMainParam
    });
    // this.updateFn();
  };

  radioChange = (e, name, param, contentsParam) => {
    const { themeMainParam } = this.state;
    if (contentsParam) {
      if (param == "themeMainParam") {
        themeMainParam[contentsParam][name] = e.target.value;
      }
    }
    this.setState(
      {
        themeMainParam: themeMainParam
      },
      () => {
        // this.updateFn();
      }
    );
  };

  selectClick = (index, types) => {
    let {
      themeMainParam,
      selected,
      chartParam,
      borderParam,
      selectedHistBarBorder,
      selectedHexElementBorder,
      selectedHistElementBorder,
      selectedRegBarBorder,
      selectedRegElementBorder,
      selectedHexBarBorder,
      group
    } = this.state;
    if (types === undefined) {
      for (let i = 0; i < selected.length; i++) {
        selected[i] = false;
      }
      selected[index] = true;
      if (index == 0) {
        chartParam["kind"] = "scatter";
      } else if (index == 1) {
        chartParam["kind"] = "hist";
      } else if (index == 2) {
        chartParam["kind"] = "hex";
        if (group == "false") {
          themeMainParam.hexMain.cmap = "#000000";
        } else if (group == "true") {
          themeMainParam.hexMain.cmap = "Accent";
        }
        console.log(themeMainParam);
        this.setState({
          themeMainParam: themeMainParam
        });
      } else if (index == 3) {
        chartParam["kind"] = "kde";
      } else if (index == 4) {
        chartParam["kind"] = "reg";
      }
      this.setState(
        {
          selected,
          chartParam: chartParam
        },
        () => {
          this.colorSelectWrap();
        }
      );
    } else if (types == "histBar") {
      for (let i = 0; i < selectedHistBarBorder.length; i++) {
        selectedHistBarBorder[i] = false;
      }
      selectedHistBarBorder[index] = true;
      if (index == 0) {
        borderParam["histBorder"]["multiple"] = "fill";
      } else if (index == 1) {
        borderParam["histBorder"]["multiple"] = "stack";
      } else if (index == 2) {
        borderParam["histBorder"]["multiple"] = "dodge";
      }
      this.setState({
        selectedHistBarBorder,
        borderParam: borderParam
      });
    } else if (types == "histElement") {
      for (let i = 0; i < selectedHistElementBorder.length; i++) {
        selectedHistElementBorder[i] = false;
      }
      selectedHistElementBorder[index] = true;
      if (index == 0) {
        borderParam["histBorder"]["element"] = "bars";
      } else if (index == 1) {
        borderParam["histBorder"]["element"] = "step";
      } else if (index == 2) {
        borderParam["histBorder"]["element"] = "poly";
      }
      this.setState({
        selectedHistElementBorder,
        borderParam: borderParam
      });
    } else if (types == "hexBar") {
      for (let i = 0; i < selectedHexBarBorder.length; i++) {
        selectedHexBarBorder[i] = false;
      }
      selectedHexBarBorder[index] = true;
      if (index == 0) {
        borderParam["hexBorder"]["multiple"] = "fill";
      } else if (index == 1) {
        borderParam["hexBorder"]["multiple"] = "stack";
      } else if (index == 2) {
        borderParam["hexBorder"]["multiple"] = "dodge";
      }
      this.setState({
        selectedHexBarBorder,
        borderParam: borderParam
      });
    } else if (types == "hexElement") {
      for (let i = 0; i < selectedHexElementBorder.length; i++) {
        selectedHexElementBorder[i] = false;
      }
      selectedHexElementBorder[index] = true;
      if (index == 0) {
        borderParam["hexBorder"]["element"] = "bars";
      } else if (index == 1) {
        borderParam["hexBorder"]["element"] = "step";
      } else if (index == 2) {
        borderParam["hexBorder"]["element"] = "poly";
      }
      this.setState({
        selectedHexElementBorder,
        borderParam: borderParam
      });
    } else if (types == "regBar") {
      for (let i = 0; i < selectedRegBarBorder.length; i++) {
        selectedRegBarBorder[i] = false;
      }
      selectedRegBarBorder[index] = true;
      if (index == 0) {
        borderParam["regBorder"]["multiple"] = "fill";
      } else if (index == 1) {
        borderParam["regBorder"]["multiple"] = "stack";
      } else if (index == 2) {
        borderParam["regBorder"]["multiple"] = "dodge";
      }
      this.setState({
        selectedRegBarBorder,
        borderParam: borderParam
      });
    } else {
      for (let i = 0; i < selectedRegElementBorder.length; i++) {
        selectedRegElementBorder[i] = false;
      }
      selectedRegElementBorder[index] = true;
      if (index == 0) {
        borderParam["regBorder"]["element"] = "bars";
      } else if (index == 1) {
        borderParam["regBorder"]["element"] = "step";
      } else if (index == 2) {
        borderParam["regBorder"]["element"] = "poly";
      }
      this.setState({
        selectedRegElementBorder,
        borderParam: borderParam
      });
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".xaxisMain-color", ".xaxisMain-color-colpick");
    this.colorSelect(".xaxisMain-text-color", ".xaxisMain-text-color-colpick");
    this.colorSelect(".yaxisMain-color", ".yaxisMain-color-colpick");
    this.colorSelect(".yaxisMain-text-color", ".yaxisMain-text-color-colpick");
    this.colorSelect(
      ".xaxisBorder-text-color",
      ".xaxisBorder-text-color-colpick"
    );
    this.colorSelect(
      ".yaxisBorder-text-color",
      ".yaxisBorder-text-color-colpick"
    );
    this.colorSelect(
      ".themeMain-regMain-color",
      ".themeMain-regMain-color-colpick"
    );
    this.colorSelect(
      ".borderParam-regBorder-color",
      ".borderParam-regBorder-color-colpick"
    );
    this.colorSelect(
      ".borderParam-hexBorder-color",
      ".borderParam-hexBorder-color-colpick"
    );
    this.colorSelect(
      ".themeMain-scatterMain-color",
      ".themeMain-scatterMain-color-colpick"
    );
    this.colorSelect(
      ".borderParam-scatterBorder-color",
      ".borderParam-scatterBorder-color-colpick"
    );
    this.colorSelect(
      ".themeMain-histMain-color",
      ".themeMain-histMain-color-colpick"
    );
    this.colorSelect(
      ".borderParam-histBorder-color",
      ".borderParam-histBorder-color-colpick"
    );
    this.colorSelect(
      ".themeMain-kdeMain-color",
      ".themeMain-kdeMain-color-colpick"
    );
    this.colorSelect(
      ".borderParam-kdeBorder-color",
      "borderParam-kdeBorder-color-colpick"
    );
    this.colorSelect(
      ".themeMain-hexMain-border-color",
      ".themeMain-hexMain-border-color-colpick"
    );
  };

  fixColor = val => {
    const {
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      themeMainParam,
      borderParam
    } = this.state;
    if (val == ".xaxisMain-color") {
      return colorPrefix(xaxisMainParam.x_title_fontcolor);
    } else if (val == ".xaxisMain-text-color") {
      return colorPrefix(xaxisMainParam.x_label_fontcolor);
    } else if (val == ".yaxisMain-text-color") {
      return colorPrefix(yaxisMainParam.y_label_fontcolor);
    } else if (val == ".yaxisMain-color") {
      return colorPrefix(yaxisMainParam.y_title_fontcolor);
    } else if (val == ".xaxisBorder-text-color") {
      return colorPrefix(xaxisBorderParam.x_title_fontcolor);
    } else if (val == ".yaxisBorder-text-color") {
      return colorPrefix(yaxisBorderParam.y_title_fontcolor);
    } else if (val == ".themeMain-regMain-color") {
      return colorPrefix(themeMainParam.regMain.color);
    } else if (val == ".borderParam-regBorder-color") {
      return colorPrefix(borderParam.regBorder.color);
    } else if (val == ".borderParam-hexBorder-color") {
      return colorPrefix(borderParam.hexBorder.palette);
    } else if (val == ".themeMain-scatterMain-color") {
      return colorPrefix(themeMainParam.scatterMain.color);
    } else if (val == ".borderParam-scatterBorder-color") {
      return colorPrefix(borderParam.scatterBorder.color);
    } else if (val == ".themeMain-histMain-color") {
      return colorPrefix(themeMainParam.histMain.color);
    } else if (val == ".borderParam-histBorder-color") {
      return colorPrefix(borderParam.histBorder.color);
    } else if (val == ".themeMain-kdeMain-color") {
      return colorPrefix(themeMainParam.kdeMain.color);
    } else if (val == ".borderParam-kdeBorder-color") {
      return colorPrefix(borderParam.kdeBorder.color);
    } else if (val == ".themeMain-hexMain-border-color") {
      return colorPrefix(themeMainParam.hexMain.color);
    }
  };

  colorSelect = (val, el) => {
    const {
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      themeMainParam,
      borderParam
    } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".xaxisMain-color") {
          xaxisMainParam.x_title_fontcolor = "#" + hex;
        } else if (val == ".xaxisMain-text-color") {
          xaxisMainParam.x_label_fontcolor = "#" + hex;
        } else if (val == ".yaxisMain-color") {
          yaxisMainParam.y_title_fontcolor = "#" + hex;
        } else if (val == ".yaxisMain-text-color") {
          yaxisMainParam.y_label_fontcolor = "#" + hex;
        } else if (val == ".xaxisBorder-text-color") {
          xaxisBorderParam.x_label_fontcolor = "#" + hex;
        } else if (val == ".yaxisBorder-text-color") {
          yaxisBorderParam.y_label_fontcolor = "#" + hex;
        } else if (val == ".themeMain-regMain-color") {
          themeMainParam.regMain.color = "#" + hex;
        } else if (val == ".borderParam-regBorder-color") {
          borderParam.regBorder.color = "#" + hex;
        } else if (val == ".borderParam-hexBorder-color") {
          borderParam.hexBorder.palette = "#" + hex;
        } else if (val == ".themeMain-scatterMain-color") {
          themeMainParam.scatterMain.color = "#" + hex;
        } else if (val == ".borderParam-scatterBorder-color") {
          borderParam.scatterBorder.color = "#" + hex;
        } else if (val == ".themeMain-histMain-color") {
          themeMainParam.histMain.color = "#" + hex;
        } else if (val == ".borderParam-histBorder-color") {
          borderParam.histBorder.color = "#" + hex;
        } else if (val == ".themeMain-kdeMain-color") {
          themeMainParam.kdeMain.color = "#" + hex;
        } else if (val == ".borderParam-kdeBorder-color") {
          borderParam.kdeBorder.color = "#" + hex;
        } else if (val == ".themeMain-hexMain-border-color") {
          themeMainParam.hexMain.color = "#" + hex;
        }
        this.setState({
          xaxisMainParam: xaxisMainParam,
          yaxisMainParam: yaxisMainParam,
          xaxisBorderParam: xaxisBorderParam,
          yaxisBorderParam: yaxisBorderParam,
          themeMainParam: themeMainParam,
          borderParam: borderParam
        });
        $(el).colpickHide();
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      parameterParam,
      borderParam,
      themeMainParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      legendParam,
      plot_file_path,
      group
    } = this.state;
    let overall_param = {};
    // "hue_order": ["Gentoo", "Chinstrap", "Adelie"],

    // # 图表样式
    // "style": "whitegrid",

    // # 颜色模式
    // "palette": "bright",

    // # 图表类型
    // "kind": "scatter",

    // # 图形高度
    // "height": 10,

    // # 主图边图比
    // "ratio": 6,

    // # 间距边图比
    // "space": 0.5
    let plot_param = Object.assign(
      {}
      // chartParam,
      // parameterParam,
      // borderParam,
      // themeMainParam,
      // xaxisMainParam,
      // yaxisMainParam,
      // xaxisBorderParam,
      // yaxisBorderParam,
      // legendParam
    );

    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_param"]["group"] =
      group == "none" ? "none" : group == "true" ? true : false;
    return params;
  };

  saveArg = () => {
    const {
      data,
      columns,
      fileState,
      graphState,
      parameterState,
      themeMainState,
      borderState,
      xaxisMainState,
      yaxisMainState,
      xaxisBorderState,
      yaxisBorderState,
      legendState,
      submitState,
      project_path,
      chartParam,
      themeMainParam,
      parameterParam,
      borderParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      legendParam,
      plot_file_path,
      project_id,
      download_obj
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path
      },
      chartParam: chartParam,
      themeMainParam: themeMainParam,
      borderParam: borderParam,
      parameterParam: parameterParam,
      xaxisMainParam: xaxisMainParam,
      yaxisMainParam: yaxisMainParam,
      xaxisBorderParam: xaxisBorderParam,
      yaxisBorderParam: yaxisBorderParam,
      legendParam: legendParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        fileState: fileState,
        graphState: graphState,
        themeMainState: themeMainState,
        parameterState: parameterState,
        borderState: borderState,
        xaxisMainState: xaxisMainState,
        yaxisMainState: yaxisMainState,
        xaxisBorderState: xaxisBorderState,
        yaxisBorderState: yaxisBorderState,
        legendState: legendState,
        submitState: submitState,
        project_path: project_path,
        download_obj: download_obj
      }
    };
    storageFn("DensityMap", JSON.stringify(plotparams));
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    let params = this.paramsFn();
    if (params.plot_param.group == "none") {
      message.warning("请选择分组信息！");
      return false;
    }

    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    // handleFetchPostJson("/plottool/cor/", this.paramsFn())
    //   .then(res => {
    //     if (res.data.code !== 2000) {
    //       this.setState({
    //         submitState: 0,
    //         updateState: 0,
    //         submitTxt: "提交绘图"
    //       });
    //       message.warning(res.data.message);
    //     } else {
    //       message.success("绘图成功");
    //       const download_obj = { png: "", pdf: "", table: "" };
    //       download_obj["pdf"] = res.data.result_data.pdf.down_url;
    //       download_obj["png"] = res.data.result_data.png.down_url;
    //       download_obj["table"] = res.data.result_data.zip.down_url;
    //       storageFn("tab", 1);
    //       this.setState(
    //         {
    //           project_path:
    //             res.data.result_data.png.preview +
    //             "?random=" +
    //             new Date().toUTCString(),
    //           tab: 1,
    //           submitState: 2,
    //           updateState: 2,
    //           submitTxt: "提交绘图",
    //           download_obj: download_obj,
    //           project_id: res.data.project_id
    //         },
    //         () => {
    //           this.saveArg();
    //         }
    //       );
    //     }
    //   })
    //   .catch(() => {
    //     this.setState({
    //       submitState: 0,
    //       updateState: 0,
    //       submitTxt: "提交绘图"
    //     });
    //   });
  };

  updateImg = () => {
    // const {
    //   project_id,
    //   chartParam,
    //   themeMainParam,
    //   parameterParam,
    //   borderParam,
    //   xaxisMainParam,
    //   yaxisMainParam,
    //   xaxisBorderParam,
    //   yaxisBorderParam,
    //   legendParam
    // } = this.state;
    // if (!this.state.updateState) {
    //   return false;
    // }
    // this.setState({
    //   updateState: 1,
    //   updateTxt: "更新中..."
    // });
    // const plot_param = Object.assign(
    //   {},
    //   chartParam,
    //   themeMainParam,
    //   parameterParam,
    //   borderParam,
    //   xaxisMainParam,
    //   yaxisMainParam,
    //   xaxisBorderParam,
    //   yaxisBorderParam,
    //   legendParam
    // );
    // const params = {};
    // params["project_id"] = project_id;
    // params["plot_param"] = plot_param;
    // handleFetchPut("/plottool/cor/", params).then(res => {
    //   this.setState({
    //     updateState: 2,
    //     updateTxt: "更新绘图"
    //   });
    //   if (res.data.code === 2000) {
    //     message.success("更新成功");
    //     const download_obj = { png: "", pdf: "", table: "" };
    //     download_obj["pdf"] = res.data.result_data.pdf.down_url;
    //     download_obj["png"] = res.data.result_data.png.down_url;
    //     download_obj["table"] = res.data.result_data.zip.down_url;
    //     this.setState(
    //       {
    //         project_path:
    //           res.data.result_data.png.preview +
    //           "?random=" +
    //           new Date().toUTCString(),
    //         download_obj: download_obj
    //       },
    //       () => {
    //         this.saveArg();
    //       }
    //     );
    //   } else {
    //     message.error("更新失败");
    //   }
    // });
  };

  downloadButton = value => {
    window.location.href = this.state.download_obj[value];
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
      this.setState(
        {
          submitState: 0,
          data: dataSource.data,
          uploadState: true,
          columns: dataSource.columns,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  render() {
    const {
      tab,
      submitState,
      submitTxt,
      project_path,
      error,
      columns,
      data,
      uploadState,
      plot_file_path,
      isFontweight,
      fileState,
      select,
      chartParam,
      borderParam,
      parameterParam,
      themeMainParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      legendParam,
      group
    } = this.state;
    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              helpTitle="查看帮助"
              title="组合密度图"
            />
            <div className="plot-content-img-box">
              <div className="plot-content-img-download">
                <Zmage className="zmage-container" src={project_path} />
              </div>

              <div className="menu-down-container menu-down-container-other">
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <UploadfileComponentDensity
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              isCorrelation={true}
              selectGroup={this.selectGroup}
              groupValue={group}
            />

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-type" style={{ paddingBottom: "0" }}>
                    <div className="chart-type-item1 new-chart-title">
                      图表类型
                    </div>
                    <div className="chart-type-item2">
                      <div
                        className="chart-top form-element"
                        style={{ marginLeft: "-20px" }}
                      >
                        <SelectedIcon
                          selectClick={index => this.selectClick(index)}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                          isCorrelation={true}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      颜色模式
                    </div>
                    <Select
                      value={chartParam.palette}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "palette", "chartParam")
                      }
                    >
                      {paletteArr.map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表样式
                    </div>
                    <Select
                      value={chartParam.style}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "style", "chartParam")
                      }
                    >
                      {styleArr.map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图形高度
                    </div>
                    <Input
                      value={chartParam.height}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "height",
                          "chartParam"
                        )
                      }
                      placeholder=""
                      className="chart-color-select new-right-element"
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      间距边图比
                    </div>
                    <Input
                      value={chartParam.space}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "space",
                          "chartParam"
                        )
                      }
                      placeholder=""
                      className="chart-color-select new-right-element"
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      主图边图比
                    </div>
                    <Input
                      value={chartParam.ratio}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "ratio",
                          "chartParam"
                        )
                      }
                      placeholder=""
                      className="chart-color-select new-right-element"
                    />
                  </div>
                </ItemListContainer>

                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      分组选择
                    </div>
                    <Checkbox
                      indeterminate={this.state.indeterminate}
                      onChange={value => this.onCheckAllChange(value)}
                      checked={this.state.checkAll}
                    >
                      全部分组
                    </Checkbox>
                  </div>
                  <div
                    className="chart-style-item2-container"
                    style={{ marginLeft: "95px", marginBottom: "20px" }}
                  >
                    <SortContainerChecked
                      arr={this.state.checkedList}
                      axis="y"
                      onSortEnd={this.onSortEnd}
                      checkElementChange={this.checkElementChange}
                    />
                  </div>
                </ItemListContainer>

                <ThemeMainSet
                  themeMainState={this.state.themeMainState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeMainState}>
                  {chartParam.kind == "scatter" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            主图颜色
                          </div>
                          <Select
                            value={themeMainParam.scatterMain.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "themeMainParam",
                                "scatterMain"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span>
                                  <span style={{ marginRight: "110px" }}></span> */}
                                  {/* {item.name} */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}

                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: themeMainParam.scatterMain.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(themeMainParam.scatterMain.color)}
                              </div>
                              <div className="themeMain-scatterMain-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move themeMain-scatterMain-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          点的大小
                        </div>
                        <Input
                          value={themeMainParam[`${chartParam.kind}Main`]["s"]}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "s",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-color-item1 new-chart-title">
                          散点形状
                        </div>
                        <Select
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["marker"]
                          }
                          className="chart-color-select new-right-element"
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "marker",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                        >
                          {["o", "^", "s", "p", "*", "+", "d"].map(
                            (item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {item}
                                </Option>
                              );
                            }
                          )}
                        </Select>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "hist" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            主图颜色
                          </div>
                          <Select
                            value={themeMainParam.histMain.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "themeMainParam",
                                "histMain"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span>
                                  <span style={{ marginRight: "110px" }}></span> */}
                                  {/* {item.name} */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}

                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: themeMainParam.histMain.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(themeMainParam.histMain.color)}
                              </div>
                              <div className="themeMain-histMain-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move themeMain-histMain-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          分箱数目
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["bins"]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "bins",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          数值转换
                        </div>
                        <Radio.Group
                          onChange={e =>
                            this.radioChange(
                              e,
                              "log_scale",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          value={
                            themeMainParam[`${chartParam.kind}Main`][
                              "log_scale"
                            ]
                          }
                        >
                          <Radio value={false}>正常</Radio>
                          <Radio value={true}>log10</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "hex" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            主图颜色
                          </div>
                          <Select
                            value={themeMainParam.hexMain.cmap}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "cmap",
                                "themeMainParam",
                                "hexMain"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span>
                                  <span style={{ marginRight: "110px" }}></span> */}
                                  {/* {item.name} */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}

                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: themeMainParam.hexMain.cmap
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(themeMainParam.hexMain.cmap)}
                              </div>
                              <div className="themeMain-hexMain-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move themeMain-hexMain-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="color-template-box"
                        style={{ marginTop: "20px" }}
                      >
                        <div className="color-template">
                          <div className="color-template-item1 new-chart-title">
                            边框颜色
                          </div>
                          <div className="color-template-item2 new-right-element-color">
                            <div
                              style={{
                                background: themeMainParam.hexMain.color
                              }}
                              className="color-template-bg"
                            ></div>
                            <div className="color-template-val">
                              {colorRgb(themeMainParam.hexMain.color)}
                            </div>
                            <div className="themeMain-hexMain-border-color color-template-icon">
                              <img
                                src={require("../../image/color_template.png")}
                                alt=""
                              />
                            </div>
                          </div>
                        </div>
                        <div className="colpick-move themeMain-hexMain-border-color-colpick"></div>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          分箱数目
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["bins"]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "bins",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          X轴转换
                        </div>
                        <Radio.Group
                          onChange={e =>
                            this.radioChange(
                              e,
                              "xscale",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["xscale"]
                          }
                        >
                          <Radio value="linear">正常</Radio>
                          <Radio value="log">log10</Radio>
                        </Radio.Group>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          Y轴转换
                        </div>
                        <Radio.Group
                          onChange={e =>
                            this.radioChange(
                              e,
                              "yscale",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["yscale"]
                          }
                        >
                          <Radio value="linear">正常</Radio>
                          <Radio value="log">log10</Radio>
                        </Radio.Group>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          六边形数目
                        </div>
                      </div>
                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          X轴
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`][
                              "gridsize"
                            ].split(",")[0]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "gridsize_first",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>
                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          Y轴
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`][
                              "gridsize"
                            ].split(",")[1]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "gridsize_second",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "kde" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            主图颜色
                          </div>
                          <Select
                            value={themeMainParam.kdeMain.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "themeMainParam",
                                "kdeMain"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span>
                                  <span style={{ marginRight: "110px" }}></span> */}
                                  {/* {item.name} */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}

                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: themeMainParam.kdeMain.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(themeMainParam.kdeMain.color)}
                              </div>
                              <div className="themeMain-kdeMain-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move themeMain-kdeMain-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              themeMainParam[`${chartParam.kind}Main`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "themeMainParam",
                                `${chartParam.kind}Main`
                              )
                            }
                          >
                            <span className="check-val">填充</span>
                          </Checkbox>
                        </div>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          轮廊数量
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["levels"]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "levels",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          带宽大小
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`][
                              "bw_method"
                            ]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "bw_method",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          带宽矫正
                        </div>
                        <Input
                          value={
                            themeMainParam[`${chartParam.kind}Main`][
                              "bw_adjust"
                            ]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "bw_adjust",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "reg" && (
                    <div>
                      <div
                        className="color-template-box"
                        style={{ marginTop: "20px" }}
                      >
                        <div className="color-template">
                          <div className="color-template-item1 new-chart-title">
                            主图颜色
                          </div>
                          <div className="color-template-item2 new-right-element-color">
                            <div
                              style={{
                                background: themeMainParam.regMain.color
                              }}
                              className="color-template-bg"
                            ></div>
                            <div className="color-template-val">
                              {colorRgb(themeMainParam.regMain.color)}
                            </div>
                            <div className="themeMain-regMain-color color-template-icon">
                              <img
                                src={require("../../image/color_template.png")}
                                alt=""
                              />
                            </div>
                          </div>
                        </div>
                        <div className="colpick-move themeMain-regMain-color-colpick"></div>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          点的大小
                        </div>
                        <Input
                          value={themeMainParam[`${chartParam.kind}Main`]["s"]}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "s",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          置信区间
                        </div>
                        <Input
                          value={themeMainParam[`${chartParam.kind}Main`]["ci"]}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "ci",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-color-item1 new-chart-title">
                          散点形状
                        </div>
                        <Select
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["marker"]
                          }
                          className="chart-color-select new-right-element"
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "marker",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                        >
                          {["o", "^", "s", "p", "*", "+", "d"].map(
                            (item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {item}
                                </Option>
                              );
                            }
                          )}
                        </Select>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          对数回归
                        </div>
                        <Radio.Group
                          onChange={e =>
                            this.radioChange(
                              e,
                              "logx",
                              "themeMainParam",
                              `${chartParam.kind}Main`
                            )
                          }
                          value={
                            themeMainParam[`${chartParam.kind}Main`]["logx"]
                          }
                        >
                          <Radio value={true}>是</Radio>
                          <Radio value={false}>否</Radio>
                        </Radio.Group>
                      </div>
                    </div>
                  )}

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={themeMainParam.alpha}
                        onChange={value =>
                          this.transparencyChange(
                            value,
                            "alpha",
                            "themeMainParam"
                          )
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div>
                </ItemListContainer>

                <BorderSet
                  borderState={this.state.borderState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.borderState}>
                  {chartParam.kind == "scatter" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            边图颜色
                          </div>
                          <Select
                            value={borderParam.scatterBorder.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "borderParam",
                                "scatterBorder"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span> */}
                                  {/* <span style={{ marginRight: "110px" }}></span> */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}
                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: borderParam.scatterBorder.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(borderParam.scatterBorder.color)}
                              </div>
                              <div className="borderParam-scatterBorder-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move borderParam-scatterBorder-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">填充</span>
                          </Checkbox>
                        </div>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "hist" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            边图颜色
                          </div>
                          <Select
                            value={borderParam.histBorder.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "borderParam",
                                "histBorder"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span> */}
                                  {/* <span style={{ marginRight: "110px" }}></span> */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}
                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: borderParam.histBorder.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(borderParam.histBorder.color)}
                              </div>
                              <div className="borderParam-histBorder-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move borderParam-histBorder-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          柱形样式
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "histBar")
                              }
                              selected={this.state.selectedHistBarBorder}
                              iconSelectedArr={
                                this.state.iconSelectedHistBarBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          图形类型
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "histElement")
                              }
                              selected={this.state.selectedHistElementBorder}
                              iconSelectedArr={
                                this.state.iconSelectedHistElementBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          核密度曲线
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["kde"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "kde",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">显示</span>
                          </Checkbox>
                        </div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">显示</span>
                          </Checkbox>
                        </div>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "hex" && (
                    <div>
                      <div className="color-template-box">
                        <div className="color-template">
                          <div className="color-template-item1 new-chart-title">
                            颜色
                          </div>
                          <div className="color-template-item2 new-right-element-color">
                            <div
                              style={{
                                background: borderParam.hexBorder.color
                              }}
                              className="color-template-bg"
                            ></div>
                            <div className="color-template-val">
                              {colorRgb(borderParam.hexBorder.color)}
                            </div>
                            <div className="borderParam-hexBorder-color color-template-icon">
                              <img
                                src={require("../../image/color_template.png")}
                                alt=""
                              />
                            </div>
                          </div>
                        </div>
                        <div className="colpick-move borderParam-hexBorder-color-colpick"></div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">填充</span>
                          </Checkbox>
                        </div>
                      </div>

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          柱形样式
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "hexBar")
                              }
                              selected={this.state.selectedHexBarBorder}
                              iconSelectedArr={
                                this.state.iconSelectedHexBarBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          图形类型
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "hexElement")
                              }
                              selected={this.state.selectedHexElementBorder}
                              iconSelectedArr={
                                this.state.iconSelectedHexElementBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          核密度曲线
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["kde"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "kde",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">显示</span>
                          </Checkbox>
                        </div>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "kde" && (
                    <div>
                      {group == "true" && (
                        <div
                          className="chart-color"
                          style={{ borderBottom: "none" }}
                        >
                          <div className="chart-color-item1 new-chart-title">
                            边图颜色
                          </div>
                          <Select
                            value={borderParam.kdeBorder.palette}
                            className="chart-color-select new-right-element"
                            onChange={value =>
                              this.formValueChange(
                                value,
                                "palette",
                                "borderParam",
                                "kdeBorder"
                              )
                            }
                          >
                            {["Accent", "brg"].map((item, index) => {
                              return (
                                <Option key={index} value={item}>
                                  {/* <span
                                    style={{
                                      position: "absolute",
                                      top: "-35px"
                                    }}
                                  >
                                    <IconFontSymbol
                                      icon={item.icon}
                                      style={{ fontSize: "100px" }}
                                    />
                                  </span> */}
                                  {/* <span style={{ marginRight: "110px" }}></span> */}
                                  {item}
                                </Option>
                              );
                            })}
                          </Select>
                        </div>
                      )}
                      {group == "false" && (
                        <div
                          className="color-template-box"
                          style={{ marginTop: "20px" }}
                        >
                          <div className="color-template">
                            <div className="color-template-item1 new-chart-title">
                              主图颜色
                            </div>
                            <div className="color-template-item2 new-right-element-color">
                              <div
                                style={{
                                  background: borderParam.kdeBorder.color
                                }}
                                className="color-template-bg"
                              ></div>
                              <div className="color-template-val">
                                {colorRgb(borderParam.kdeBorder.color)}
                              </div>
                              <div className="borderParam-kdeBorder-color color-template-icon">
                                <img
                                  src={require("../../image/color_template.png")}
                                  alt=""
                                />
                              </div>
                            </div>
                          </div>
                          <div className="colpick-move borderParam-kdeBorder-color-colpick"></div>
                        </div>
                      )}

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">填充</span>
                          </Checkbox>
                        </div>
                      </div>
                    </div>
                  )}

                  {chartParam.kind == "reg" && (
                    <div>
                      <div
                        className="color-template-box"
                        style={{ marginTop: "20px" }}
                      >
                        <div className="color-template">
                          <div className="color-template-item1 new-chart-title">
                            颜色
                          </div>
                          <div className="color-template-item2 new-right-element-color">
                            <div
                              style={{
                                background: borderParam.regBorder.color
                              }}
                              className="color-template-bg"
                            ></div>
                            <div className="color-template-val">
                              {colorRgb(borderParam.regBorder.color)}
                            </div>
                            <div className="borderParam-regBorder-color color-template-icon">
                              <img
                                src={require("../../image/color_template.png")}
                                alt=""
                              />
                            </div>
                          </div>
                        </div>
                        <div className="colpick-move borderParam-regBorder-color-colpick"></div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          颜色填充
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["fill"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "fill",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">填充</span>
                          </Checkbox>
                        </div>
                      </div>

                      <div
                        className="chart-style"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          核密度曲线
                        </div>
                        <div className="chart-style-item2">
                          <Checkbox
                            checked={
                              borderParam[`${chartParam.kind}Border`]["kde"]
                            }
                            onChange={e =>
                              this.plotStyleFn(
                                "kde",
                                e,
                                "borderParam",
                                `${chartParam.kind}Border`
                              )
                            }
                          >
                            <span className="check-val">显示</span>
                          </Checkbox>
                        </div>
                      </div>

                      <div
                        className="chart-color"
                        style={{ borderBottom: "none" }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          分箱数目
                        </div>
                        <Input
                          value={
                            borderParam[`${chartParam.kind}Border`]["bins"]
                          }
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "bins",
                              "borderParam",
                              `${chartParam.kind}Border`
                            )
                          }
                          placeholder=""
                          className="chart-color-select new-right-element"
                        />
                      </div>

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          柱形样式
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "regBar")
                              }
                              selected={this.state.selectedRegBarBorder}
                              iconSelectedArr={
                                this.state.iconSelectedRegBarBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className="chart-type"
                        style={{ paddingBottom: "0" }}
                      >
                        <div className="chart-type-item1 new-chart-title">
                          图形类型
                        </div>
                        <div className="chart-type-item2">
                          <div
                            className="chart-top form-element"
                            style={{ marginLeft: "-20px" }}
                          >
                            <SelectedIcon
                              selectClick={index =>
                                this.selectClick(index, "regElement")
                              }
                              selected={this.state.selectedRegElementBorder}
                              iconSelectedArr={
                                this.state.iconSelectedRegElementBorderArr
                              }
                              isCorrelation={true}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      XY轴刻度
                    </div>
                    <div className="chart-style-item2">
                      <Checkbox
                        checked={borderParam.marginal_ticks}
                        onChange={e =>
                          this.plotStyleFn("marginal_ticks", e, "borderParam")
                        }
                      >
                        <span className="check-val">显示</span>
                      </Checkbox>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      透明度
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <IconFont
                        icon="icon-transparent"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={borderParam.alpha}
                        onChange={value =>
                          this.transparencyChange(value, "alpha", "borderParam")
                        }
                        style={{
                          width: 144,
                          marginLeft: 20,
                          marginRight: 20,
                          position: "relative",
                          top: 2
                        }}
                      />
                      <IconFont
                        icon="icon-opaque"
                        style={{
                          width: "16px",
                          height: "16px",
                          color: "#cccccc"
                        }}
                      />
                    </div>
                  </div>
                </ItemListContainer>

                <XaxisMainSet
                  xaxisMainState={this.state.xaxisMainState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisMainState}>
                  <div className="third-title">标题样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={xaxisMainParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisMainParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisMainParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisMainParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisMainParam.x_title_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_fontsize",
                          "xaxisMainParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: xaxisMainParam.x_title_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisMainParam.x_title_fontcolor)}
                        </div>
                        <div className="xaxisMain-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxisMain-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisMainParam.x_label_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_font",
                          "xaxisMainParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisMainParam.x_label_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_fontsize",
                          "xaxisMainParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: xaxisMainParam.x_label_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisMainParam.x_label_fontcolor)}
                        </div>
                        <div className="xaxisMain-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxisMain-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={xaxisMainParam.x_label_fontrotation}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_fontrotation",
                          "xaxisMainParam"
                        )
                      }
                    >
                      {["-90", "-60", "-45", "0", "45", "60", "90"].map(
                        (item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        }
                      )}
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisMainSet
                  yaxisMainState={this.state.yaxisMainState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisMainState}>
                  <div className="third-title">标题样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={yaxisMainParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisMainParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisMainParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisMainParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisMainParam.y_title_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_fontsize",
                          "yaxisMainParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: yaxisMainParam.y_title_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisMainParam.y_title_fontcolor)}
                        </div>
                        <div className="yaxisMain-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move yaxisMain-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisMainParam.y_label_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_font",
                          "yaxisMainParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisMainParam.y_label_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_fontsize",
                          "yaxisMainParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: yaxisMainParam.y_label_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisMainParam.y_label_fontcolor)}
                        </div>
                        <div className="yaxisMain-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move yaxisMain-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={yaxisMainParam.y_label_fontrotation}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_fontrotation",
                          "yaxisMainParam"
                        )
                      }
                    >
                      {["-90", "-60", "-45", "0", "45", "60", "90"].map(
                        (item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        }
                      )}
                    </Select>
                  </div>
                </ItemListContainer>

                <XaxisBorderSet
                  xaxisBorderState={this.state.xaxisBorderState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisBorderState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisBorderParam.x_label_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_font",
                          "xaxisBorderParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisBorderParam.x_label_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_fontsize",
                          "xaxisBorderParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: xaxisBorderParam.x_label_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisBorderParam.x_label_fontcolor)}
                        </div>
                        <div className="xaxisBorder-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxisBorder-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={xaxisBorderParam.x_label_fontrotation}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_label_fontrotation",
                          "xaxisBorderParam"
                        )
                      }
                    >
                      {["-90", "-60", "-45", "0", "45", "60", "90"].map(
                        (item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        }
                      )}
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisBorderSet
                  yaxisBorderState={this.state.yaxisBorderState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisBorderState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisBorderParam.y_label_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_font",
                          "yaxisBorderParam",
                          "tag"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisBorderParam.y_label_fontsize}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_fontsize",
                          "yaxisBorderParam",
                          "tag"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{
                            background: yaxisBorderParam.y_label_fontcolor
                          }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisBorderParam.y_label_fontcolor)}
                        </div>
                        <div className="yaxisBorder-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move yaxisBorder-text-color-colpick"></div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-color-item1 new-chart-title">
                      角度
                    </div>
                    <Select
                      value={yaxisBorderParam.y_label_fontrotation}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_label_fontrotation",
                          "yaxisBorderParam"
                        )
                      }
                    >
                      {["-90", "-60", "-45", "0", "45", "60", "90"].map(
                        (item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        }
                      )}
                    </Select>
                  </div>
                </ItemListContainer>

                {chartParam.kind == "kde" ||
                chartParam.kind == "scatter" ||
                chartParam.kind == "hist" ? (
                  <div>
                    <LegendSet
                      legendState={this.state.legendState}
                      diagramFn={this.diagramFn}
                    />

                    <ItemListContainer tips={this.state.legendState}>
                      <div
                        className="chart-style"
                        style={{ borderBottom: "none", paddingTop: 30 }}
                      >
                        <div className="chart-color-item1 new-chart-title">
                          方向
                        </div>
                        <Select
                          value={legendParam.pos}
                          className="chart-color-select new-right-element"
                          onChange={value =>
                            this.formValueChange(value, "pos", "legendParam")
                          }
                        >
                          {[
                            { name: "best", value: "0" },
                            { name: "upper right", value: "1" },
                            { name: "upper left", value: "2" },
                            { name: "lower left", value: "3" },
                            { name: "lower right", value: "4" },
                            { name: "center right", value: "7" },
                            { name: "upper center", value: "9" }
                          ].map((item, index) => {
                            return (
                              <Option key={index} value={item.value}>
                                {item.name}
                              </Option>
                            );
                          })}
                        </Select>
                      </div>

                      <div className="third-title">标题样式</div>
                      <div className="caption">
                        <div className="caption-item1 new-chart-title">
                          标题
                        </div>
                        <Input
                          value={legendParam.title}
                          onChange={e =>
                            this.formValueChange(
                              e.target.value,
                              "title",
                              "legendParam"
                            )
                          }
                          className="caption-item2 new-right-element"
                        />
                      </div>
                      <div className="family">
                        <div className="family-item1 new-chart-title">字体</div>
                        <Select
                          value={legendParam.title_font}
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "title_font",
                              "legendParam"
                            )
                          }
                          className="family-item2 new-family-item2"
                        >
                          {font_list_image.map(item => (
                            <Option key={item.value} value={item.value}>
                              {item.name}
                            </Option>
                          ))}
                        </Select>

                        <Select
                          value={legendParam.title_fontsize}
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "title_fontsize",
                              "legendParam"
                            )
                          }
                          className="size-item2 new-size-item2"
                        >
                          {fontsize_list.map(val => (
                            <Option key={val} value={val}>
                              {val}
                            </Option>
                          ))}
                        </Select>
                      </div>

                      <div className="third-title">标签样式</div>
                      <div className="family">
                        <div className="family-item1 new-chart-title">字体</div>
                        <Select
                          value={legendParam.label_font}
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "label_font",
                              "legendParam",
                              "tag"
                            )
                          }
                          className="family-item2 new-family-item2"
                        >
                          {font_list_image.map(item => (
                            <Option key={item.value} value={item.value}>
                              {item.name}
                            </Option>
                          ))}
                        </Select>

                        <Select
                          value={legendParam.label_fontsize}
                          onChange={value =>
                            this.formValueChange(
                              value,
                              "label_fontsize",
                              "legendParam",
                              "tag"
                            )
                          }
                          className="size-item2 new-size-item2"
                        >
                          {fontsize_list.map(val => (
                            <Option key={val} value={val}>
                              {val}
                            </Option>
                          ))}
                        </Select>
                      </div>
                    </ItemListContainer>
                  </div>
                ) : null}
              </ul>
            </AdjustmentContainer>
            {this.state.tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={this.state.updateState}
                updateTxt={this.state.updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default DensityMap;
