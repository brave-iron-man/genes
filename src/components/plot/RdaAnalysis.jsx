import React, { Component } from "react";
import { saveAs } from "file-saver";
import { Input, Icon, Select, Checkbox, message, Radio } from "antd";
import {
  columnsData,
  storageFn,
  storageDel,
  urlPrefix,
  colorPrefix
} from "../../utils/utils";
import DownloadComponent from "../common/plotCommon/DownloadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  heatMapcoloArr
  // coloArr,
  // valueArr,
  // heatMapColor
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import SelectedIcon from "../common/analysisCommon/SelectedIconComponent";
import {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  LegendSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  colorRgb,
  removeColPickMethod
  // dataJsonMethod,
  // stripscript,
  // debounceOther
} from "../../utils/tableMethods";
import { handleFetchPostJson, handleFetchGet } from "../../request/request";
import api from "../../fetch/fetch";
import $ from "jquery";
import "../../style/flowerplot";
const { Option } = Select;
const CheckboxGroup = Checkbox.Group;

const plainOptions = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nith",
  "ten"
];
const defaultCheckedList = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nith",
  "ten"
];

const plainOptions2 = [
  "group1",
  "group2",
  "group3",
  "group4",
  "group5",
  "group6",
  "group7",
  "group8",
  "group9",
  "group10"
];
const defaultCheckedList2 = [
  "group1",
  "group2",
  "group3",
  "group4",
  "group5",
  "group6",
  "group7",
  "group8",
  "group9",
  "group10"
];

const maintitleFont = [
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
const maintitleFontsize = [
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
const standArr = [
  "none",
  "total",
  "max",
  "frequency",
  "normalize",
  "range",
  "rank",
  "standardize",
  "pa",
  "chi.square",
  "hellinger",
  "log"
];
class RdaAnalysis extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      cloudFile: false,
      fileIndex: -1, //下载文件类型
      downloadState: false, //隐藏下载下拉
      tab: -1, //图表切换0：图表数据，1：图表调整
      fileState: 0, //上传文件类型状态1：本地，2：云端，3：示例
      submitState: 0, //提交绘图0：提交，1：绘图中，2：禁止提交
      updateState: 0, //更新视图0：禁止更新，1：更新中,2：更新
      select: false, //上传文件下拉true：显示，false：隐藏
      chartState: 0, //图表类型
      graphState: false, //图表设置
      themeState: false, //主标题设置
      xaxisState: false, //X轴设置
      yaxisState: false, //Y轴设置
      legendState: false,
      parameterState: false,

      chartParam: {
        color: "first_color"
      },
      themeParam: {
        main_title: "",
        main_title_font: "Arial",
        main_title_size: "12",
        main_title_color: "#000000"
      },
      xaxisParam: {
        x_title: "",
        x_title_font: "Arial",
        x_title_size: "12",
        x_title_color: "#000000",
        x_text_font: "Arial",
        x_text_size: "12",
        x_text_color: "#000000"
      },
      yaxisParam: {
        y_title: "",
        y_title_font: "Arial",
        y_title_size: "12",
        y_title_color: "#000000",
        y_text_font: "Arial",
        y_text_size: "12",
        y_text_color: "#000000"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "Arial",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "Arial",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      parameterParam: {
        stand_species: "none",
        scale_scores: "none",
        show_species: false,
        show_factor: true,
        num_species: "10",
        sort_species: "goodness",
        show_label: false,
        plot_type: "none",
        confidence_ellipse: "0.95",
        select_group: [],
        select_factor: []
      },
      iconSelectedArr: [
        {
          icon: "icon-g_scatter_plot",
          iconActive: "icon-scatter_plot1",
          name: "散点图"
        },
        {
          icon: "icon-g_group_connection",
          iconActive: "icon-group_connection",
          name: "按组连线",
          disabled: false
        },
        {
          icon: "icon-g_confidence_ellipse",
          iconActive: "icon-confidence_ellipse",
          name: "置信椭圆",
          disabled: false
        }
      ],
      selected: [true, false, false],
      uploadState: false, //文件上传成功true，失败false
      error: "", //文件上传错误
      columns: [], //表格头部
      data: [], //表格内容
      plot_file_path: "", //文件路径
      project_path: "", //图片路径
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",

      timer: null, //定时器
      downloadArr: [
        //下载类型
        {
          suffix: ".pdf",
          name: "flowerplot.pdf",
          type: "application/pdf"
        },
        {
          suffix: ".png",
          name: "flowerplot.png",
          type: "image/png"
        },
        {
          suffix: ".svg",
          name: "flowerplot.svg",
          type: "image/svg+xml"
        },
        {
          suffix: ".eps",
          name: "flowerplot.eps",
          type: "application/postscript"
        }
      ],
      isFontweight: false,

      checkedList: defaultCheckedList,
      indeterminate: false,
      checkAll: true,

      checkedList2: defaultCheckedList2,
      indeterminate2: false,
      checkAll2: true
    };
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    // 刷新是调用调用原来的数据
    if (storageFn("plot")) {
      var plot = JSON.parse(storageFn("plot"));
      this.setState({
        ...plot.submit,
        ...plot.other,
        updateState: 2
      });
    } else {
      if (this.props.location.state) {
        storageFn("tab", 1);
        let d = new Date();
        let params = {};
        this.props.location.state.params.forEach(item => {
          params[item.en_name] = item.value;
        });
        this.setState(
          {
            ...params,
            project_path:
              this.props.location.state.img + "?random=" + d.toUTCString(),
            tab: 1,
            submitState: 2,
            updateState: 2,
            plot_file_path: this.props.location.state.path,
            isFontweight: true
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        this.sampleFn(false);
      }
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false
        },
        () => {
          handleFetchPostJson(api.select_pdata, {
            select_path: this.props.args.path
          }).then(res => {
            if (res.data.code === 2000) {
              var data = columnsData(res.data);
              this.setState(
                {
                  plot_file_path: res.data.data_path,
                  isFontweight: true,
                  columns: data.columns,
                  data: data.data,
                  error: "文件上传成功",
                  submitState: 0,
                  uploadState: true
                },
                () => {
                  this.state.timer = setTimeout(() => {
                    this.setState({
                      uploadState: false,
                      error: ""
                    });
                  }, 3000);
                }
              );
            }
          });
        }
      );
    }
  }

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("plot");
    clearTimeout(this.state.timer);
  }

  // 显示隐藏下载下拉
  downloadFn = () => {
    if (this.state.downloadState) {
      this.setState({
        downloadState: false
      });
    } else {
      this.setState({
        downloadState: true
      });
    }
  };

  // 选择下载文件类型
  downloadFile = index => {
    this.setState({
      fileIndex: index
    });
    if (index !== 4) {
      saveAs(
        urlPrefix(this.state.project_path) +
          this.state.downloadArr[index].suffix,
        this.state.downloadArr[index].name,
        this.state.downloadArr[index].type
      );
    } else {
      $(".plot-content-img-download").printArea();
    }
  };

  //示例文件
  sampleFn = isFontweight => {
    var param = {
      plot_type: "FlowerPlot"
    };
    handleFetchGet(`${api.samplefile}?plot_type=FlowerPlot`, param).then(
      res => {
        if (res.data.code === 2000) {
          var data = columnsData(res.data);
          this.setState({
            downloadUrl: res.data.sample_file_path,
            plot_file_path: res.data.sample_file_path,
            isFontweight: isFontweight,
            columns: data.columns,
            data: data.data,
            error: "",
            submitState: 0,
            project_path: res.data.sample_png_path
          });
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
  };

  // 图标数据
  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  //选择上传方式
  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return;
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

  // 显示上传文件下拉
  showUpload = () => {
    if (this.state.select) {
      this.setState({
        select: false,
        error: ""
      });
    } else {
      this.setState({
        select: true,
        error: ""
      });
    }
  };

  // 图表调整切换
  diagramFn = name => {
    if (!storageFn("token")) return;
    const {
      graphState,
      themeState,
      xaxisState,
      yaxisState,
      legendState,
      parameterState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState(() => ({
          graphState: !graphState
        }));
        break;
      case "parameter":
        this.setState(() => ({
          parameterState: !parameterState
        }));
        break;
      case "theme":
        this.setState(() => ({
          themeState: !themeState
        }));
        break;
      case "xaxis":
        this.setState(() => ({
          xaxisState: !xaxisState
        }));
        break;
      case "yaxis":
        this.setState(() => ({
          yaxisState: !yaxisState
        }));
        break;
      case "legend":
        this.setState(() => ({
          legendState: !legendState
        }));
        break;
    }
  };

  // 花瓣图参数
  paramsFn = () => {
    var params = {
      plot_file_path: this.state.plot_file_path
    };
    return params;
  };

  formValueChange = (value, name, param, types) => {
    const {
      parameterParam,
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam
    } = this.state;
    if (param == "parameterParam") {
      parameterParam[name] = value;
    } else if (param == "chartParam") {
      chartParam[name] = value;
    } else if (param == "themeParam") {
      themeParam[name] = value;
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
    } else {
      legendParam[name] = value;
    }
    this.setState({
      parameterParam: parameterParam,
      chartParam: chartParam,
      themeParam: themeParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam
    });
  };

  radioChange = (e, name) => {
    const parameterParam = this.state.parameterParam;
    parameterParam[name] = e.target.value;
    this.setState({
      parameterParam: parameterParam
    });
  };

  // 图表类型
  selectClick = index => {
    let { selected } = this.state;
    for (let i = 0; i < selected.length; i++) {
      selected[i] = false;
    }
    selected[index] = true;
    this.setState({
      selected
    });
  };

  onChange = (checkedList, type) => {
    if (type) {
      this.setState({
        checkedList2: checkedList,
        indeterminate2:
          !!checkedList.length && checkedList.length < plainOptions2.length,
        checkAll2: checkedList.length === plainOptions2.length
      });
    } else {
      this.setState({
        checkedList,
        indeterminate:
          !!checkedList.length && checkedList.length < plainOptions.length,
        checkAll: checkedList.length === plainOptions.length
      });
    }
  };

  onCheckAllChange = (e, type) => {
    if (type) {
      this.setState({
        checkedList2: e.target.checked ? plainOptions2 : [],
        indeterminate2: false,
        checkAll2: e.target.checked
      });
    } else {
      this.setState({
        checkedList: e.target.checked ? plainOptions : [],
        indeterminate: false,
        checkAll: e.target.checked
      });
    }
  };

  colorSelectWrap = () => {
    this.colorSelect(".theme-color", ".theme-color-colpick");
    this.colorSelect(".xaxis-color", ".xaxis-color-colpick");
    this.colorSelect(".yaxis-color", ".yaxis-color-colpick");
    this.colorSelect(".legend-color", ".legend-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
  };

  fixColor = val => {
    if (val == ".theme-color") {
      return colorPrefix(this.state.themeParam.main_title_color);
    } else if (val == ".xaxis-color") {
      return colorPrefix(this.state.xaxisParam.x_title_color);
    } else if (val == ".yaxis-color") {
      return colorPrefix(this.state.yaxisParam.y_title_color);
    } else if (val == ".legend-color") {
      return colorPrefix(this.state.legendParam.legend_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(this.state.xaxisParam.x_text_color);
    } else if (val == ".yaxis-text-color") {
      return colorPrefix(this.state.yaxisParam.y_text_color);
    } else {
      return colorPrefix(this.state.legendParam.legend_text_color);
    }
  };

  colorSelect = (val, el) => {
    const { themeParam, xaxisParam, yaxisParam, legendParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".theme-color") {
          themeParam.main_title_color = "#" + hex;
        } else if (val == ".xaxis-color") {
          xaxisParam.x_title_color = "#" + hex;
        } else if (val == ".yaxis-color") {
          yaxisParam.y_title_color = "#" + hex;
        } else if (val == ".legend-color") {
          legendParam.legend_title_color = "#" + hex;
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
        } else {
          legendParam.legend_text_color = "#" + hex;
        }
        this.setState({
          themeParam: themeParam,
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          legendParam: legendParam
        });
        // this.updateFn();
        $(el).colpickHide();
      }
    });
  };

  //保存参数
  saveArg = () => {
    var plotparams = {
      submit: this.paramsFn(),
      other: {
        data: this.state.data,
        columns: this.state.columns,
        fileState: this.state.fileState,
        graphState: this.state.graphState,
        themeState: this.state.themeState,
        tagState: this.state.tagState,
        submitState: this.state.submitState,
        project_path: this.state.project_path
      }
    };
    storageFn("plot", JSON.stringify(plotparams));
  };

  //提交绘图
  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    }
    if (this.state.submitState !== 0) return;
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson(api.flowerplot, this.paramsFn())
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 2,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          this.props.args.notifyFn(1, res.data.message);
        } else {
          storageFn("tab", 1);
          var d = new Date();
          this.setState(
            {
              project_path:
                res.data.output_filepath + "?random=" + d.toUTCString(),
              tab: 1,
              submitState: 2,
              updateState: 2,
              submitTxt: "提交绘图"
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
          submitTxt: "提交绘图"
        });
      });
  };

  // 更新视图
  updateImg = type => {
    if (!this.state.updateState) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });

    var params = Object.assign(
      { project_path: this.state.project_path },
      this.paramsFn()
    );
    handleFetchPostJson(api.updateflower, params)
      .then(res => {
        if (res.data.code === 2000) {
          var d = new Date();
          this.setState(
            {
              updateState: 2,
              updateTxt: "更新绘图",
              project_path:
                res.data.output_filepath + "?random=" + d.toUTCString()
            },
            () => {
              this.saveArg();
            }
          );
        } else {
          this.setState({
            updateState: 2,
            updateTxt: "更新绘图"
          });
        }
      })
      .catch(err => {});
  };

  render() {
    const {
      chartParam,
      themeParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      parameterParam
    } = this.state;
    // 本地文件上传
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.setState({
            error: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError() {
        this.setState({
          error: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage)
          .then(res => {
            if (res.data.code === 2000) {
              let storage =
                res.data.storage.indexOf("M") !== -1
                  ? res.data.storage.replace(/M/, "") / 1024
                  : Number(res.data.storage.replace(/G/, ""));
              let storageAll = Number(res.data.total_storage.replace(/G/, ""));
              if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
                const formData = new FormData();
                formData.append("localfile", file);
                handleFetchPostJson(api.uploadlocal, formData)
                  .then(res => {
                    if (res.data.code === 2000) {
                      var data = columnsData(res.data);
                      this.setState(
                        {
                          plot_file_path: res.data.file_save_path,
                          isFontweight: true,
                          columns: data.columns,
                          data: data.data,
                          error: "文件上传成功",
                          submitState: 0,
                          uploadState: true
                        },
                        () => {
                          this.state.timer = setTimeout(() => {
                            this.setState({
                              uploadState: false,
                              error: ""
                            });
                          }, 3000);
                        }
                      );
                    } else {
                      this.setState({
                        res:
                          (res &&
                            res.data &&
                            (res.data.message ||
                              (res.data.non_field_errors &&
                                res.data.non_field_errors[0]))) ||
                          "文件格式有问题，请重新上传！"
                      });
                    }
                  })
                  .catch(onError);
              } else {
                message.error("存储空间已达上限！");
              }
            }
          })
          .catch(() => {
            message.error("网络错误！");
          });
      }
    };
    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          {/* 左侧内容  */}
          <div className="plot-content-item1">
            <div className="title">
              {this.state.updateState ? "RDA冗余分析图" : "RDA冗余分析图示例"}
            </div>
            <div className="plot-content-img-box">
              {/* 展示绘图 */}
              <div className="plot-content-img-download">
                {/* <img
                  src={this.state.project_path}
                  style={{
                    position: "absolute",
                    width: "60%",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)"
                  }}
                  className={`${this.state.updateState ? "cursor" : ""}`}
                  alt=""
                /> */}
              </div>
              {/* 下载 */}

              <DownloadComponent
                submitState={this.state.submitState}
                downloadState={this.state.downloadState}
                fileIndex={this.state.fileIndex}
                downloadFn={this.downloadFn}
                downloadFile={this.downloadFile}
                isEPS={true}
              />
            </div>
          </div>

          {/* 右侧内容 */}
          <div className="plot-content-item2">
            {/* 图表头部切换 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            {/* 文件上传 */}
            <UploadfileComponent
              tab={this.state.tab}
              plot_file_path={this.state.plot_file_path}
              showUpload={this.showUpload}
              downloadUrl={this.state.downloadUrl}
              select={this.state.select}
              fileTab={this.fileTab}
              uploadProps={uploadProps}
              fileState={this.state.fileState}
              uploadState={this.state.uploadState}
              error={this.state.error}
              columns={[]}
              data={[]}
              submitState={this.state.submitState}
              submitTxt={this.state.submitTxt}
              submitImg={this.submitImg}
              isFontweight={this.state.isFontweight}
            />
            {/*分界线*/}

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                {/* 
                  图表设置与详情
                */}
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">图表颜色</div>
                    <Select
                      value={chartParam.color}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(value, "color", "chartParam")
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

                  {/* 图表类型 */}
                  <div className="chart-type">
                    <div className="chart-type-item1">图表类型</div>
                    <div className="chart-type-item2">
                      <div className="chart-top form-element">
                        <SelectedIcon
                          selectClick={this.selectClick}
                          selected={this.state.selected}
                          iconSelectedArr={this.state.iconSelectedArr}
                        />
                      </div>
                    </div>
                  </div>
                </ItemListContainer>

                {/*参数调整 */}
                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">椭圆置信度</div>
                    <Select
                      value={parameterParam.confidence_ellipse}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "confidence_ellipse",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="0.95">0.95</Option>
                      <Option value="0.9">0.9</Option>
                      <Option value="0.8">0.8</Option>
                      <Option value="0.7">0.7</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1">数据标准化</div>
                    <Select
                      value={parameterParam.stand_species}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "stand_species",
                          "parameterParam"
                        )
                      }
                    >
                      {standArr.map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      得分缩放
                    </div>
                    <Select
                      value={parameterParam.scale_scores}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "scale_scores",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="none">none</Option>
                      <Option value="sites">sites</Option>
                      <Option value="species">species</Option>
                      <Option value="symmetric">symmetric</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-color-item1"
                      style={{ width: "70px" }}
                    >
                      排序方法
                    </div>
                    <Select
                      value={parameterParam.sort_species}
                      className="chart-color-select"
                      style={{ width: "225px" }}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "sort_species",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="goodness">goodness</Option>
                      <Option value="abundance">abundance</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示因子
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_factor")}
                        value={parameterParam.show_factor}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示样品名
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_label")}
                        value={parameterParam.show_label}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      显示物种
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChange(e, "show_species")}
                        value={parameterParam.show_species}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      物种数量
                    </div>
                    <Input
                      value={parameterParam.num_species}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "num_species",
                          "parameterParam"
                        )
                      }
                      placeholder="默认10，取值范围≥1 的整数"
                      className="chart-color-select"
                      style={{ width: "225px", background: "#f5f5f5" }}
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      对应因子
                    </div>
                    <Checkbox
                      indeterminate={this.state.indeterminate}
                      onChange={value => this.onCheckAllChange(value, false)}
                      checked={this.state.checkAll}
                    >
                      全部因子
                    </Checkbox>
                  </div>
                  <div
                    style={{
                      width: "150px",
                      border: "1px solid #ddd",
                      height: "150px",
                      marginLeft: "100px",
                      padding: "10px",
                      overflow: "auto"
                    }}
                  >
                    <CheckboxGroup
                      options={plainOptions}
                      value={this.state.checkedList}
                      onChange={value => this.onChange(value, false)}
                    />
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1"
                      style={{ width: "70px" }}
                    >
                      对应分组
                    </div>
                    <Checkbox
                      indeterminate={this.state.indeterminate2}
                      onChange={value => this.onCheckAllChange(value, true)}
                      checked={this.state.checkAll2}
                    >
                      全部分组
                    </Checkbox>
                  </div>
                  <div
                    style={{
                      width: "150px",
                      border: "1px solid #ddd",
                      height: "150px",
                      marginLeft: "100px",
                      padding: "10px",
                      overflow: "auto"
                    }}
                  >
                    <CheckboxGroup
                      options={plainOptions2}
                      value={this.state.checkedList2}
                      onChange={value => this.onChange(value, true)}
                    />
                  </div>
                </ItemListContainer>

                {/* 主标题设置 */}
                <ThemeSet
                  themeState={this.state.themeState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.themeState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={themeParam.main_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "main_title",
                          "themeParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={themeParam.main_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_font",
                          "themeParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={themeParam.main_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "main_title_size",
                          "themeParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: themeParam.main_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(themeParam.main_title_color)}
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

                {/* X轴设置 */}
                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={xaxisParam.x_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "x_title",
                          "xaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_font",
                          "xaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_title_size",
                          "xaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: xaxisParam.x_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_title_color)}
                        </div>
                        <div className="xaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_font",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_size",
                          "xaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* Y轴设置 */}
                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={yaxisParam.y_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "y_title",
                          "yaxisParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_font",
                          "yaxisParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_title_size",
                          "yaxisParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: yaxisParam.y_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_title_color)}
                        </div>
                        <div className="yaxis-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_font",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_size",
                          "yaxisParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                {/* 图例设置 */}
                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1">标题</div>
                    <Input
                      value={legendParam.legend_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title",
                          "legendParam"
                        )
                      }
                      placeholder="输入文字不超过12个字符"
                      className="caption-item2"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={legendParam.legend_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font",
                          "legendParam"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>
                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={legendParam.legend_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size",
                          "legendParam"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: legendParam.legend_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color)}
                        </div>
                        <div className="legend-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="family-item2"
                    >
                      {maintitleFont.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="size">
                    <div className="size-item1">字号</div>
                    <Select
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam",
                          "tag"
                        )
                      }
                      className="size-item2"
                    >
                      {maintitleFontsize.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1">颜色</div>
                      <div className="color-template-item2">
                        <div
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {/* 更新视图 */}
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

export default RdaAnalysis;
