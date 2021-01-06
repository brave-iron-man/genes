import React, { Component } from "react";
import {
  Input,
  Select,
  message,
  Radio,
  Switch,
  Menu,
  Dropdown,
  Icon,
  Tooltip
} from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { heatMapcoloArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  ChartSet,
  ThemeSet,
  ParameterSet,
  TagSet,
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

const color_backup = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};
const plot_arr = [
  { name: "circle", value: "circle", icon: "icon-circle1" },
  { name: "color", value: "color", icon: "icon-heatmap1" },
  { name: "ellipse", value: "ellipse", icon: "icon-oval" },
  { name: "number", value: "number", icon: "icon-number" },
  { name: "pie", value: "pie", icon: "icon-pie" },
  { name: "shade", value: "shade", icon: "icon-shadow" },
  { name: "square", value: "square", icon: "icon-Square" }
];
const plot_arr_other = [
  { name: "circle", value: "circle", icon: "icon-circle1" },
  { name: "square", value: "square", icon: "icon-Square" }
];
const sort_arr = [
  { name: "original", value: "original" },
  { name: "AOE", value: "AOE" },
  { name: "FPC", value: "FPC" },
  { name: "hclust", value: "hclust" },
  { name: "alphabet", value: "alphabet" }
];
const clustering_arr = [
  { name: "complete", value: "complete" },
  { name: "ward", value: "ward" },
  { name: "ward.D", value: "ward.D" },
  { name: "ward.D2", value: "ward.D2" },
  { name: "single", value: "single" },
  { name: "average", value: "average" },
  { name: "mcquitty", value: "mcquitty" },
  { name: "median", value: "median" },
  { name: "centroid", value: "centroid" }
];
const correlation_arr = [
  "0.2",
  "0.5",
  "0.8",
  "1",
  "1.2",
  "1.5",
  "1.8",
  "2",
  "2.5",
  "3"
];
const number_arr = ["0", "1", "2", "3", "4"];
const shadow_arr = [
  { name: "negative", value: "negative" },
  { name: "positive", value: "positive" },
  { name: "all", value: "all" }
];

const theme_arr = [
  { name: "theme_grid", value: "1" },
  { name: "theme_calc", value: "2" },
  { name: "theme_classic", value: "3" },
  { name: "theme_excel", value: "4" },
  { name: "theme_few", value: "5" },
  { name: "theme_gdocs", value: "6" },
  { name: "theme_gray", value: "7" },
  { name: "theme_minimal", value: "8" },
  { name: "theme_pander", value: "9" },
  { name: "theme_solarized", value: "10" },
  { name: "theme_stata", value: "11" },
  { name: "theme_void", value: "12" }
];
const sign_arr = [
  { name: "不显著点", value: "pch" },
  { name: "显著点", value: "label_sig" },
  { name: "不显著点p值", value: "p-value" },
  { name: "不显著点空白", value: "blank" },
  { name: "不标识", value: "n" }
];
const sign_number = ["3", "5", "7", "9", "11"];
const tag_obj = {
  full: [
    { value: "lt", name: "left-top" },
    { value: "d", name: "diag" },
    { value: "n", name: "none" }
  ],
  lower: [
    { value: "ld", name: "left-diag" },
    { value: "lt", name: "left-top" },
    { value: "n", name: "none" },
    { value: "d", name: "diag" }
  ],
  upper: [
    { value: "td", name: "top-diag" },
    { value: "lt", name: "left-top" },
    { value: "n", name: "none" },
    { value: "d", name: "diag" }
  ],
  combine: [
    { value: "lt", name: "left-top" },
    { value: "d", name: "diag" },
    { value: "n", name: "none" }
  ]
};

class Correlation extends Component {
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
      themeState: false,
      tagState: false,
      legendState: false,

      color_tip: "first_color",
      chartParam: {
        color: "BrBG",
        type: "full",
        style: "circle",
        gg_theme: "1",
        upper_style: "circle",
        lower_style: "color",
        scale: "none",
        cor_method: "pearson",
        order_cor: "AOE",
        hclust_method: "complete",
        rect_num: "3",
        rect_col: "#000000",
        rect_lwd: "1",
        addCoef: false,
        number_col: "#000000",
        number_cex: "0.8",
        number_digits: "2",
        addshade: "all",
        shade_col: "#ffffff",
        add_insig: false,
        sig_level: "0.05",
        insig: "pch",
        pch_cex: "1",
        pch_col: "#000000",
        diag: true,
        family: "sans"
      },
      themeParam: {
        main_title: "",
        main_cex: "1",
        main_col: "#000000"
      },
      tagParam: {
        tl_pos: tag_obj["full"][0].value,
        tl_col: "#000000",
        tl_cex: "1",
        tl_srt: "45"
      },
      legendParam: {
        cl_pos: "r",
        cl_length: "5",
        cl_cex: "0.8"
      },
      iconSelectedArr: [
        {
          icon: "icon-g_all",
          iconActive: "icon-all",
          name: "完整图"
        },
        {
          icon: "icon-g_left_half",
          iconActive: "icon-left_half",
          name: "下三角图",
          disabled: false
        },
        {
          icon: "icon-g_right_half",
          iconActive: "icon-right_half",
          name: "上三角图",
          disabled: false
        },
        {
          icon: "icon-g_space",
          iconActive: "icon-space",
          name: "组合图",
          disabled: false
        },
        {
          icon: "icon-g_border_heat_map",
          iconActive: "icon-border_heat_map",
          name: "主题完整图",
          disabled: false
        },
        {
          icon: "icon-g_border_triangle_up",
          iconActive: "icon-border_triangle_up",
          name: "主题上三角图",
          disabled: false
        },
        {
          icon: "icon-g_border_triangle_down",
          iconActive: "icon-border_triangle_down",
          name: "主题下三角图",
          disabled: false
        }
      ],
      selected: [true, false, false, false, false, false, false]
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("Correlation")) {
      const plot = JSON.parse(storageFn("Correlation"));
      const selected = this.state.selected;
      const typeArr = [
        "full",
        "lower",
        "upper",
        "combine",
        "gfull",
        "gupper",
        "glower"
      ];
      typeArr.forEach((item, index) => {
        if (item == plot.chartParam.type) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });
      this.setState({
        chartParam: plot.chartParam,
        themeParam: plot.themeParam,
        tagParam: plot.tagParam,
        legendParam: plot.legendParam,
        ...plot.submit,
        ...plot.other,
        updateState: 2,
        selected: selected,
        project_id: plot.project_id
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn(false);
      }
    }
  }

  previewData = project_id => {
    storageFn("tab", 1);
    this.chartOpen = true;
    let { chartParam, themeParam, tagParam, legendParam } = this.state;
    let param = {
      chartParam: chartParam,
      themeParam: themeParam,
      tagParam: tagParam,
      legendParam: legendParam
    };
    handleFetchPostJson("/plottool/cor_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.input_data.data_path;
        let table = dataReorganization(resource.input_data.show_data);
        let project_path = resource.result_data.png.preview;
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = resource.result_data.pdf.down_url;
        download_obj["png"] = resource.result_data.png.down_url;
        download_obj["table"] = resource.result_data.zip.down_url;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (themeParam.hasOwnProperty(key)) {
            param["themeParam"][key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param["tagParam"][key] = value;
          }
        }
        const selected = this.state.selected;
        const typeArr = [
          "full",
          "lower",
          "upper",
          "combine",
          "gfull",
          "gupper",
          "glower"
        ];
        typeArr.forEach((item, index) => {
          if (item == resource.param_data.type) {
            selected[index] = true;
          } else {
            selected[index] = false;
          }
        });
        this.setState(
          {
            ...param,
            isFontweight: true,
            plot_file_path: plot_file_path,
            data: table.data,
            columns: table.columns,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            selected: selected,
            download_obj: download_obj,
            submitState: 2,
            updateState: 2,
            tab: 1,
            project_id: this.props.location.state.project_id
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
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
    storageDel("Correlation");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/cor_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data_file;
        const dataSource = dataReorganization(data.show_data);
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = res.data.result_data.pdf.down_url;
        download_obj["png"] = res.data.result_data.png.down_url;
        download_obj["table"] = res.data.result_data.zip.down_url;
        this.setState({
          plot_file_path: data.file_path,
          downloadUrl: data.file_path,
          isFontweight: isFontweight,
          columns: dataSource.columns,
          data: dataSource.data,
          error: "",
          submitState: 0,
          project_path:
            res.data.result_data.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj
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
      themeState,
      legendState,
      tagState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "theme":
        this.setState({
          themeState: !themeState
        });
        break;
      case "parameter":
        this.setState({
          parameterState: !parameterState
        });
        break;
      case "tag":
        this.setState({
          tagState: !tagState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, themeParam, legendParam, tagParam } = this.state;
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam["color"] = color_backup[value];
        this.setState({
          color_tip: value
        });
      } else {
        chartParam[name] = value;
      }
    } else if (param == "themeParam") {
      themeParam[name] = value;
    } else if (param == "tagParam") {
      tagParam[name] = value;
    } else {
      legendParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      themeParam: themeParam,
      tagParam: tagParam,
      legendParam: legendParam
    });
  };

  radioChange = (e, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = e.target.value;
    this.setState({
      chartParam: chartParam
    });
  };

  switchChange = (checked, name) => {
    const chartParam = this.state.chartParam;
    chartParam[name] = checked;
    this.setState({
      chartParam: chartParam
    });
  };

  selectClick = index => {
    let { selected, chartParam, tagParam } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    if (index == 0) {
      chartParam["type"] = "full";
      tagParam["tl_pos"] = tag_obj["full"][0].value;
    } else if (index == 1) {
      chartParam["type"] = "lower";
      tagParam["tl_pos"] = tag_obj["lower"][0].value;
    } else if (index == 2) {
      chartParam["type"] = "upper";
      tagParam["tl_pos"] = tag_obj["upper"][0].value;
    } else if (index == 3) {
      chartParam["type"] = "combine";
      tagParam["tl_pos"] = tag_obj["combine"][0].value;
    } else if (index == 4) {
      chartParam["type"] = "gfull";
      tagParam["tl_pos"] = "d";
      chartParam["style"] = "circle";
    } else if (index == 5) {
      chartParam["type"] = "gupper";
      tagParam["tl_pos"] = "d";
      chartParam["style"] = "circle";
    } else {
      chartParam["type"] = "glower";
      tagParam["tl_pos"] = "d";
      chartParam["style"] = "circle";
    }
    this.setState({
      selected,
      chartParam: chartParam,
      tagParam: tagParam
    });
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".rect-color", ".rect-color-colpick");
    this.colorSelect(".correlation-color", ".correlation-color-colpick");
    this.colorSelect(".shadow-color", ".shadow-color-colpick");
    this.colorSelect(".sign-color", ".sign-color-colpick");
    this.colorSelect(".tag-color", ".tag-color-colpick");
  };

  fixColor = val => {
    const { themeParam, chartParam, tagParam } = this.state;
    if (val == ".theme-color") {
      return colorPrefix(themeParam.main_col);
    } else if (val == ".rect-color") {
      return colorPrefix(chartParam.rect_col);
    } else if (val == ".correlation-color") {
      return colorPrefix(chartParam.number_col);
    } else if (val == ".shadow-color") {
      return colorPrefix(chartParam.shade_col);
    } else if (val == ".sign-color") {
      return colorPrefix(chartParam.pch_col);
    } else if (val == ".tag-color") {
      return colorPrefix(tagParam.tl_col);
    }
  };

  colorSelect = (val, el) => {
    const { chartParam, themeParam, tagParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".theme-color") {
          themeParam.main_col = "#" + hex;
        } else if (val == ".rect-color") {
          chartParam.rect_col = "#" + hex;
        } else if (val == ".correlation-color") {
          chartParam.number_col = "#" + hex;
        } else if (val == ".shadow-color") {
          chartParam.shade_col = "#" + hex;
        } else if (val == ".sign-color") {
          chartParam.pch_col = "#" + hex;
        } else if (val == ".tag-color") {
          tagParam.tl_col = "#" + hex;
        }
        this.setState({
          chartParam: chartParam,
          themeParam: themeParam,
          tagParam: tagParam
        });
        $(el).colpickHide();
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      plot_file_path
    } = this.state;
    let plot_param = Object.assign(
      {},
      tagParam,
      chartParam,
      themeParam,
      legendParam
    );
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    return params;
  };

  saveArg = () => {
    const {
      data,
      columns,
      fileState,
      graphState,
      themeState,
      tagState,
      legendState,
      submitState,
      project_path,
      chartParam,
      themeParam,
      tagParam,
      legendParam,
      color_tip,
      plot_file_path,
      project_id,
      download_obj
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path
      },
      chartParam: chartParam,
      themeParam: themeParam,
      tagParam: tagParam,
      legendParam: legendParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        fileState: fileState,
        graphState: graphState,
        tagState: tagState,
        themeState: themeState,
        legendState: legendState,
        submitState: submitState,
        project_path: project_path,
        download_obj: download_obj,
        color_tip: color_tip
      }
    };
    storageFn("Correlation", JSON.stringify(plotparams));
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    this.paramsFn();
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/cor/", this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "", table: "" };
          download_obj["pdf"] = res.data.result_data.pdf.down_url;
          download_obj["png"] = res.data.result_data.png.down_url;
          download_obj["table"] = res.data.result_data.zip.down_url;
          storageFn("tab", 1);
          this.setState(
            {
              project_path:
                res.data.result_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              submitState: 2,
              updateState: 2,
              submitTxt: "提交绘图",
              download_obj: download_obj,
              project_id: res.data.project_id
            },
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState({
          submitState: 0,
          updateState: 0,
          submitTxt: "提交绘图"
        });
      });
  };

  updateImg = () => {
    const {
      project_id,
      chartParam,
      themeParam,
      tagParam,
      legendParam
    } = this.state;
    if (!this.state.updateState) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    const plot_param = Object.assign(
      {},
      chartParam,
      themeParam,
      tagParam,
      legendParam
    );
    const params = {};
    params["project_id"] = project_id;
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/cor/", params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = res.data.result_data.pdf.down_url;
        download_obj["png"] = res.data.result_data.png.down_url;
        download_obj["table"] = res.data.result_data.zip.down_url;
        this.setState(
          {
            project_path:
              res.data.result_data.png.preview +
              "?random=" +
              new Date().toUTCString(),
            download_obj: download_obj
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error("更新失败");
      }
    });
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
      themeParam,
      tagParam,
      legendParam
    } = this.state;
    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="table">
          <a onClick={() => this.downloadButton("table")}>结果表格</a>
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
              title="相关系数图"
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
            <UploadfileComponentOther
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
            />

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={this.state.color_tip}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_tip", "chartParam")
                      }
                    >
                      {heatMapcoloArr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span
                              style={{ position: "absolute", top: "-35px" }}
                            >
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "100px" }}
                              />
                            </span>
                            <span style={{ marginRight: "110px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-type" style={{ paddingBottom: "0" }}>
                    <div className="chart-type-item1 new-chart-title">
                      图表类型
                    </div>
                    <div className="chart-type-item2">
                      <div className="chart-top form-element">
                        <SelectedIcon
                          selectClick={this.selectClick}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                          isCorrelation={true}
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: chartParam.type == "combine" ? "none" : "block"
                    }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        图形样式
                      </div>
                      <Select
                        value={chartParam.style}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "style", "chartParam")
                        }
                      >
                        {(chartParam.type == "gfull" ||
                        chartParam.type == "gupper" ||
                        chartParam.type == "glower"
                          ? plot_arr_other
                          : plot_arr
                        ).map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <span>
                                <IconFontSymbol
                                  icon={item.icon}
                                  style={{ fontSize: "14px" }}
                                />
                              </span>
                              <span style={{ marginRight: "10px" }}></span>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>

                  <div
                    style={{
                      display:
                        chartParam.type == "gfull" ||
                        chartParam.type == "gupper" ||
                        chartParam.type == "glower"
                          ? "block"
                          : "none"
                    }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        主题样式
                      </div>
                      <Select
                        value={chartParam.gg_theme}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "gg_theme", "chartParam")
                        }
                      >
                        {theme_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>

                  <div
                    style={{
                      display: chartParam.type == "combine" ? "block" : "none"
                    }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        上三角样式
                      </div>
                      <Select
                        value={chartParam.upper_style}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "upper_style",
                            "chartParam"
                          )
                        }
                      >
                        {plot_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <span>
                                <IconFontSymbol
                                  icon={item.icon}
                                  style={{ fontSize: "14px" }}
                                />
                              </span>
                              <span style={{ marginRight: "10px" }}></span>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        下三角样式
                      </div>
                      <Select
                        value={chartParam.lower_style}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "lower_style",
                            "chartParam"
                          )
                        }
                      >
                        {plot_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              <span>
                                <IconFontSymbol
                                  icon={item.icon}
                                  style={{ fontSize: "14px" }}
                                />
                              </span>
                              <span style={{ marginRight: "10px" }}></span>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>

                  <div
                    style={{
                      display: chartParam.style == "shade" ? "block" : "none"
                    }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        添加阴影
                      </div>
                      <Select
                        value={chartParam.addshade}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "addshade", "chartParam")
                        }
                      >
                        {shadow_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="color-template-box chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "0px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          阴影颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: chartParam.shade_col }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(chartParam.shade_col)}
                          </div>
                          <div className="shadow-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move shadow-color-colpick"></div>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      显示对角
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "diag")}
                        value={chartParam.diag}
                      >
                        <Radio value={true}>显示</Radio>
                        <Radio value={false}>隐藏</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      全局字体
                    </div>
                    <Select
                      value={chartParam.family}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "family", "chartParam")
                      }
                    >
                      <Option value="sans">sans</Option>
                      <Option value="serif">serif</Option>
                      <Option value="mono">mono</Option>
                    </Select>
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
                      数据处理
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "scale")}
                        value={chartParam.scale}
                      >
                        <Radio value={"none"}>无</Radio>
                        <Radio value={"log10"}>log10</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      相关性算法
                    </div>
                    <Select
                      value={chartParam.cor_method}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "cor_method", "chartParam")
                      }
                    >
                      <Option value="pearson">pearson</Option>
                      <Option value="kendall">kendall</Option>
                      <Option value="spearman">spearman</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      排序方式
                    </div>
                    <Select
                      value={chartParam.order_cor}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "order_cor", "chartParam")
                      }
                    >
                      {sort_arr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div
                    style={{
                      display:
                        chartParam.order_cor == "hclust" ? "block" : "none"
                    }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        聚类方式
                      </div>
                      <Select
                        value={chartParam.hclust_method}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "hclust_method",
                            "chartParam"
                          )
                        }
                      >
                        {clustering_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        聚类矩形
                      </div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        数目
                      </div>
                      <Input
                        value={chartParam.rect_num}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "rect_num",
                            "chartParam"
                          )
                        }
                        className="caption-item2 new-right-element"
                      />
                    </div>

                    <div
                      className="color-template-box chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "0px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: chartParam.rect_col }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(chartParam.rect_col)}
                          </div>
                          <div className="rect-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move rect-color-colpick"></div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        宽度
                      </div>
                      <Input
                        value={chartParam.rect_lwd}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "rect_lwd",
                            "chartParam"
                          )
                        }
                        placeholder="整数[1,5]"
                        className="caption-item2 new-right-element"
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      系数值
                    </div>
                    <div className="chart-style-item2">
                      <Switch
                        checked={chartParam.addCoef}
                        onChange={e => this.switchChange(e, "addCoef")}
                      />
                    </div>
                  </div>

                  <div
                    style={{ display: chartParam.addCoef ? "block" : "none" }}
                  >
                    <div
                      className="color-template-box chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "0px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          系数值颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: chartParam.number_col }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(chartParam.number_col)}
                          </div>
                          <div className="correlation-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move correlation-color-colpick"></div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        系数值大小
                      </div>
                      <Select
                        value={chartParam.number_cex}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "number_cex",
                            "chartParam"
                          )
                        }
                      >
                        {correlation_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        小数位数
                      </div>
                      <Select
                        value={chartParam.number_digits}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "number_digits",
                            "chartParam"
                          )
                        }
                      >
                        {number_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      显著性标识
                    </div>
                    <div className="chart-style-item2">
                      <Switch
                        checked={chartParam.add_insig}
                        onChange={e => this.switchChange(e, "add_insig")}
                      />
                    </div>
                  </div>

                  <div
                    style={{ display: chartParam.add_insig ? "block" : "none" }}
                  >
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        显著水平
                      </div>
                      <Select
                        value={chartParam.sig_level}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "sig_level", "chartParam")
                        }
                      >
                        <Option value="0.01">0.01</Option>
                        <Option value="0.05">0.05</Option>
                      </Select>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        标识类型
                      </div>
                      <Select
                        value={chartParam.insig}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "insig", "chartParam")
                        }
                      >
                        {sign_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>

                    <div
                      className="color-template-box chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "0px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          标识颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: chartParam.pch_col }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(chartParam.pch_col)}
                          </div>
                          <div className="sign-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move sign-color-colpick"></div>
                    </div>

                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        标识大小
                      </div>
                      <Select
                        value={chartParam.pch_cex}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(value, "pch_cex", "chartParam")
                        }
                      >
                        {correlation_arr.map((item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  </div>
                </ItemListContainer>

                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={themeParam.main_cex}
                      onChange={value =>
                        this.formValueChange(value, "main_cex", "themeParam")
                      }
                      style={{ width: "230px" }}
                    >
                      {[
                        "0.2",
                        "0.5",
                        "0.8",
                        "1",
                        "1.2",
                        "1.5",
                        "1.8",
                        "2",
                        "2.5",
                        "3"
                      ].map((item, index) => (
                        <Option key={index} value={item}>
                          {item}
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
                          style={{ background: themeParam.main_col }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_col)}
                        </div>
                        <div className="theme-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move theme-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={this.chartOpen}
                />
                <ItemListContainer tips={this.state.tagState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      位置
                    </div>
                    <Select
                      value={tagParam.tl_pos}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "tl_pos", "tagParam")
                      }
                      disabled={
                        chartParam.type == "gfull" ||
                        chartParam.type == "gupper" ||
                        chartParam.type == "glower"
                          ? true
                          : false
                      }
                    >
                      {(chartParam.type == "gfull" ||
                      chartParam.type == "gupper" ||
                      chartParam.type == "glower"
                        ? tag_obj["full"]
                        : tag_obj[chartParam.type]
                      ).map((item, index) => (
                        <Option key={index} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div
                    className="color-template-box chart-style"
                    style={{ borderBottom: "none" }}
                  >
                    <div
                      className="color-template"
                      style={{ marginBottom: "0px" }}
                    >
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: tagParam.tl_col }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(tagParam.tl_col)}
                        </div>
                        <div className="tag-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move tag-color-colpick"></div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      大小
                    </div>
                    <Select
                      value={tagParam.tl_cex}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "tl_cex", "tagParam")
                      }
                    >
                      {correlation_arr.map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      标签角度
                    </div>
                    <Select
                      value={tagParam.tl_srt}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "tl_srt", "tagParam")
                      }
                    >
                      {["0", "30", "45", "60", "90", "270"].map(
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

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      位置
                      <Tooltip
                        placement="top"
                        title="该参数只有当“图形类型”选择“full”时候生效"
                      >
                        <Icon
                          type="question-circle"
                          style={{
                            marginLeft: "5px",
                            fontSize: "14px",
                            cursor: "pointer",
                            color: "rgba(0, 0, 0, 0.4)"
                          }}
                        />
                      </Tooltip>
                    </div>
                    <Select
                      value={legendParam.cl_pos}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "cl_pos", "legendParam")
                      }
                    >
                      <Option value="r">right</Option>
                      <Option value="b">bottom</Option>
                      <Option value="n">none</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      标签数目
                    </div>
                    <Select
                      value={legendParam.cl_length}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "cl_length", "legendParam")
                      }
                    >
                      {sign_number.map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      大小
                    </div>
                    <Select
                      value={legendParam.cl_cex}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "cl_cex", "legendParam")
                      }
                    >
                      {correlation_arr.map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>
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

export default Correlation;
