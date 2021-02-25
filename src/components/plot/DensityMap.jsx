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
import UploadfileComponentDensity from "../common/plotCommon/UploadfileComponentDensity";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { coloArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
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
  dataReorganization,
  font_list,
  fontsize_list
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
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};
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

      color_tip: "seventh_color",
      color_tip2: "seventh_color",
      chartParam: {
        color: "NPG",
        color2: "NPG",
        kind: "scatter",
        palette: "deep",
        style: "darkgrid",
        height: "",
        space: "",
        ratio: ""
      },
      themeMainParam: {},
      parameterParam: {},
      borderParam: {},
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
        title_fontsize: "12",
        label_font: "Arial",
        label_fontsize: "12"
      },
      iconSelectedArr: [
        {
          icon: "icon-g_all",
          iconActive: "icon-all",
          name: "scatter"
        },
        {
          icon: "icon-g_left_half",
          iconActive: "icon-left_half",
          name: "hist",
          disabled: false
        },
        {
          icon: "icon-g_right_half",
          iconActive: "icon-right_half",
          name: "hex",
          disabled: false
        },
        {
          icon: "icon-g_space",
          iconActive: "icon-space",
          name: "kde",
          disabled: false
        },
        {
          icon: "icon-g_border_heat_map",
          iconActive: "icon-border_heat_map",
          name: "reg",
          disabled: false
        }
      ],
      selected: [true, false, false, false, false],
      group: "none"
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("DensityMap")) {
      const plot = JSON.parse(storageFn("DensityMap"));
      const selected = this.state.selected;
      const typeArr = ["scatter", "hist", "hex", "kde", "reg"];
      typeArr.forEach((item, index) => {
        if (item == plot.chartParam.kind) {
          selected[index] = true;
        } else {
          selected[index] = false;
        }
      });
      this.setState({
        chartParam: plot.chartParam,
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

  selectGroup = value => {
    this.setState({
      group: value
    });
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
    // handleFetchGet("/plottool/cor_sample/").then(res => {
    //   if (res.data.code === 2000) {
    //     const data = res.data.data_file;
    //     const dataSource = dataReorganization(data.show_data);
    //     const download_obj = { png: "", pdf: "", table: "" };
    //     download_obj["pdf"] = res.data.result_data.pdf.down_url;
    //     download_obj["png"] = res.data.result_data.png.down_url;
    //     download_obj["table"] = res.data.result_data.zip.down_url;
    //     this.setState({
    //       plot_file_path: data.file_path,
    //       downloadUrl: data.file_path,
    //       isFontweight: isFontweight,
    //       columns: dataSource.columns,
    //       data: dataSource.data,
    //       error: "",
    //       submitState: 0,
    //       project_path:
    //         res.data.result_data.png.preview +
    //         "?random=" +
    //         new Date().toUTCString(),
    //       download_obj: download_obj
    //     });
    //   } else {
    //     this.setState({
    //       downloadUrl: "",
    //       error: (res && res.data && res.data.message) || "示例文件出错啦"
    //     });
    //   }
    // });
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

  formValueChange = (value, name, param) => {
    const {
      chartParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
      legendParam
    } = this.state;
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam["color"] = color_backup[value];
        this.setState({
          color_tip: value
        });
      } else if (name == "color_tip2") {
        chartParam["color2"] = color_backup[value];
        this.setState({
          color_tip2: value
        });
      } else {
        chartParam[name] = value;
      }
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
    }
    this.setState({
      chartParam: chartParam,
      xaxisMainParam: xaxisMainParam,
      yaxisMainParam: yaxisMainParam,
      xaxisBorderParam: xaxisBorderParam,
      yaxisBorderParam: yaxisBorderParam,
      legendParam: legendParam
    });
  };

  selectClick = index => {
    let { selected, chartParam } = this.state;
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
    } else if (index == 3) {
      chartParam["kind"] = "kde";
    } else if (index == 4) {
      chartParam["kind"] = "reg";
    }
    this.setState({
      selected,
      chartParam: chartParam
    });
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
  };

  fixColor = val => {
    const {
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam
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
    }
  };

  colorSelect = (val, el) => {
    const {
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam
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
        }
        this.setState({
          xaxisMainParam: xaxisMainParam,
          yaxisMainParam: yaxisMainParam,
          xaxisBorderParam: xaxisBorderParam,
          yaxisBorderParam: yaxisBorderParam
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
      plot_file_path
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      parameterParam,
      borderParam,
      themeMainParam,
      xaxisMainParam,
      yaxisMainParam,
      xaxisBorderParam,
      yaxisBorderParam,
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
      color_tip,
      color_tip2,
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
        download_obj: download_obj,
        color_tip: color_tip,
        color_tip2: color_tip2
      }
    };
    storageFn("DensityMap", JSON.stringify(plotparams));
  };

  submitImg = () => {
    // if (!storageFn("token")) {
    //   this.props.args.showPopup(1);
    //   return false;
    // }
    // this.paramsFn();
    // if (this.state.submitState !== 0) {
    //   return false;
    // }
    // this.setState({
    //   submitState: 1,
    //   submitTxt: "绘图中..."
    // });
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
              groupValue={this.state.group}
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
                      {coloArr.map((item, index) => {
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

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      边图颜色
                    </div>
                    <Select
                      value={this.state.color_tip2}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_tip2", "chartParam")
                      }
                    >
                      {coloArr.map((item, index) => {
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
                <ItemListContainer
                  tips={this.state.parameterState}
                ></ItemListContainer>

                <ThemeMainSet
                  themeMainState={this.state.themeMainState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer
                  tips={this.state.themeMainState}
                ></ItemListContainer>

                <BorderSet
                  borderState={this.state.borderState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer
                  tips={this.state.borderState}
                ></ItemListContainer>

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
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
                        "0",
                        "1",
                        "2",
                        "3",
                        "4",
                        "5",
                        "6",
                        "7",
                        "8",
                        "9",
                        "10"
                      ].map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="third-title">标题样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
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
                        this.formValueChange(value, "title_font", "legendParam")
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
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
                      {font_list.map(item => (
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
