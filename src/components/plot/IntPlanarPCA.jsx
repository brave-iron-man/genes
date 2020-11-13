import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import * as d3 from "d3";
import $ from "jquery";

import TableComponent from "../common/analysisCommon/TableComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import Uploadfile from "../common/plotCommon/Uploadfile";
import { IconFont } from "../common/IconFontComponent";
import {
  realR,
  hoverR,
  symbolR,
  symbolArr,
  storageFn,
  symbolIcon,
  storageDel,
  colorPrefix,
  columnsData
} from "../../utils/utils";
import {
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  LineStyleComponent,
  ChartTypeComponent,
  CloudTitleComponent,
  FileUploadComponent,
  ChartColorsComponent,
  ThemeSetRotateComponent
} from "./../common/plotCommon/PlotComponent";
import {
  valueArr,
  CheckedGroup,
  Transparency,
  ShowGroupName,
  InputAddonComponent,
  MultiSelectComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
import api from "../../fetch/cloudPlot";
import fetch from "../../fetch/fetch";
const { Panel } = Collapse;
let timer = null;
const xyTwoArr = ["PC1", "PC2"];
const xyThreeArr = ["PC1", "PC2", "PC3"];

export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",
    error2: "",
    columns: [],
    columns2: [],
    fileState: 0,
    fileState2: 0,
    select: false,
    submitState: 0,
    select2: false,
    dataSource: [],
    dataSource2: [],
    downloadUrl: "",
    downloadUrl2: "",
    cloudFile: false,
    cloudFile2: false,
    uploadState: false,
    plot_file_path: "",
    plot_file_path2: "",
    uploadState2: false,
    isFontweight: false,
    isFontweight2: false,
    submitTxt: "提交绘图",

    project_id: "",

    checkedArr: [
      {
        checked: false,
        txt: "添加网格线"
      },
      {
        checked: false,
        txt: "添加中心点连线",
        disabled: false
      },
      {
        checked: false,
        txt: "原点辅助线"
      },
      {
        checked: true,
        txt: "添加边框"
      }
    ],
    iconArr: [
      {
        checked: true,
        title: "散点图",
        disabled: false,
        icon: "icon-g_scatter_plot",
        iconActive: "icon-scatter_plot1"
      },
      {
        checked: false,
        disabled: false,
        title: "按组连线",
        icon: "icon-g_group_connection",
        iconActive: "icon-group_connection"
      },
      {
        checked: false,
        disabled: false,
        title: "置信椭圆",
        icon: "icon-g_confidence_ellipse",
        iconActive: "icon-confidence_ellipse"
      }
    ],
    topArr: [
      { input: 0, value: "A", name: "A", placeholder: "[0 - 3]" },
      { input: 0, value: "B", name: "B", placeholder: "[0 - 3]" },
      { input: 0, value: "C", name: "C", placeholder: "[0 - 3]" }
    ],
    opacity: 0.2,
    dotSize: "5",
    topValue: "A",
    lineShape: "0",
    bottomValue: "0",
    placeholder: "[0 - 3]",
    checkedAll: false,
    groupcheckedArr: [
      { name: "A", checked: true },
      { name: "B", checked: true },
      { name: "C", checked: true }
    ],
    selectLeftValue: "A",
    indeterminate: false,
    chartColor: "first_color",
    selectRightValue: "circle",
    selectLeftArr: ["A", "B", "C"],

    selectX: "PC1",
    selectY: "PC2",

    main_title: "",
    main_title_size: "12",
    main_title_font: "Arial",
    main_title_color: "#000000",

    x_title: "",
    x_title_size: "12",
    x_text_size: "12",
    x_text_font: "Arial",
    x_title_font: "Arial",
    x_text_color: "#000000",
    x_title_color: "#000000",

    y_title: "",
    y_text_size: "12",
    y_title_size: "12",
    y_text_font: "Arial",
    y_title_font: "Arial",
    y_text_color: "#000000",
    y_title_color: "#000000"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (sessionStorage.getItem("intPlanarPCA")) {
      this.setState({
        ...JSON.parse(sessionStorage.getItem("intPlanarPCA"))
      });
    } else if (state && state.project_id) {
      this.resultPreview(state.project_id);
    } else {
      this.sampleFn("default");
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile: false,
          plot_file_path2: "",
          plot_file_path: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path, "data");
        }
      );
    }

    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          submitState: 0,
          cloudFile2: false,
          // plot_file_path: "",
          plot_file_path2: this.props.args.path
        },
        () => {
          this.cloudFileFn(this.props.args.path, "group");
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("intPlanarPCA");
  }

  // 获取示例
  sampleFn = type => {
    handleFetchGet(api.ipca_sample)
      .then(({ data }) => {
        let stateObj = {};
        if (data.code === 2000) {
          const dataObj = columnsData(data.data);
          const groupObj = columnsData({ show_data: data.group.show_group });
          if (type === "data") {
            stateObj = {
              // columns: dataObj.columns,
              // dataSource: dataObj.data,
              plot_file_path: data.data.data_path
            };
          } else if (type === "group") {
            stateObj = {
              // columns2: groupObj.columns,
              // dataSource2: groupObj.data,
              plot_file_path2: data.group.group_path
            };
          } else {
            stateObj = {
              // columns: dataObj.columns,
              // dataSource: dataObj.data,
              // columns2: groupObj.columns,
              // dataSource2: groupObj.data,
              plot_file_path: data.data.data_path,
              plot_file_path2: data.group.group_path
            };
          }
          stateObj.error = "";
          stateObj.error2 = "";
          stateObj.submitState = 0;
          stateObj.downloadUrl = data.data.data_path;
          stateObj.downloadUrl2 = data.group.group_path;
        } else {
          stateObj = {
            downloadUrl: "",
            downloadUrl2: "",
            error: data.message || "示例文件出错啦",
            error2: data.message || "示例文件出错啦"
          };
        }
        this.setState(stateObj);
      })
      .catch(err => {
        message.error("获取示例数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = (path, type) => {
    handleFetchPostJson(fetch.select_pdata, {
      select_path: path
    })
      .then(({ data }) => {
        let stateObj = {};
        let disappear = {};
        if (data.code === 2000) {
          if (type === "data") {
            let dataObj = columnsData({
              show_data: data.show_data
            });
            stateObj = {
              uploadState: true,
              isFontweight: true,
              error: "文件上传成功！",
              // columns: dataObj.columns,
              // dataSource: dataObj.data,
              plot_file_path: data.data_path
            };
            disappear = {
              error: "",
              uploadState: false
            };
          } else {
            let groupObj = columnsData({
              show_data: data.show_data
            });
            stateObj = {
              uploadState2: true,
              isFontweight2: true,
              error2: "文件上传成功！",
              // columns2: groupObj.columns,
              // dataSource2: groupObj.data,
              plot_file_path2: data.data_path
            };
            disappear = {
              error2: "",
              uploadState2: false
            };
          }
        } else {
          stateObj =
            type === "data"
              ? {
                  uploadState: false,
                  error: data.message
                }
              : {
                  uploadState2: false,
                  error2: data.message
                };
        }
        this.setState(stateObj, () => {
          if (data.code !== 2000) return;
          timer = setTimeout(() => {
            this.setState(disappear);
          }, 3000);
        });
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchPostJson(api.ipca_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            ...data.param_data
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn("data");
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      select: false,
      fileState: index
    });
  };

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn("group");
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      select2: false,
      fileState2: index
    });
  };

  showUpload = () => {
    const { select } = this.state;
    this.setState({
      error: "",
      select: !select
    });
  };

  showUpload2 = () => {
    const { select2 } = this.state;
    this.setState({
      error2: "",
      select2: !select2
    });
  };

  // 参数调整
  selectChange = (value, type, panel, subType) => {
    console.log(value);
    let obj = {};
    if (type === "chartColor") {
      obj[type] = value;
    } else if (type === "selectLeftValue") {
      obj[type] = value;
    } else if (type === "selectRightValue") {
      obj[type] = value;
    } else if (type === "dotSize") {
      obj[type] = value;
    } else if (type === "lineShape") {
      obj[type] = value;
    } else if (type === "opacity") {
      obj[type] = value;
    } else if (type === "selectX") {
      obj[type] = value;
    } else if (type === "selectY") {
      obj[type] = value;
    } else if (panel === "theme") {
      if (type === "family") {
        obj["main_title_font"] = value;
      } else {
        obj["main_title_size"] = value;
      }
    } else if (panel === "xAxis") {
      if (subType === "title") {
        if (type === "family") {
          obj["x_title_font"] = value;
        } else {
          obj["x_title_size"] = value;
        }
      } else {
        if (type === "family") {
          obj["x_text_font"] = value;
        } else {
          obj["x_text_size"] = value;
        }
      }
    } else if (panel === "yAxis") {
      if (subType === "title") {
        if (type === "family") {
          obj["y_title_font"] = value;
        } else {
          obj["y_title_size"] = value;
        }
      } else {
        if (type === "family") {
          obj["y_text_font"] = value;
        } else {
          obj["y_text_size"] = value;
        }
      }
    }
    this.setState(obj);
  };

  // 图表样式
  checkboxChartChange = (value, index) => {
    const { checkedArr } = this.state;
    checkedArr[index].checked = value;
    this.setState({
      checkedArr
    });
  };

  checkedAllChange = () => {};

  checkedChange = () => {};

  topChange = () => {};

  bottomChange = () => {};

  // 图表类型
  selectChart = index => {
    const { iconArr } = this.state;
    iconArr.forEach((item, i) => {
      iconArr[i].checked = false;
    });
    iconArr[index].checked = true;
    this.setState({
      iconArr
    });
  };

  // 输入框
  inputChange = (value, type) => {
    this.setState({
      [type]: value
    });
  };

  // 图表展开折叠
  collapseChange = key => {
    if (key.includes("themeSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#theme-set-title-color",
          "themeSet",
          "main_title_color"
        );
      });
    }
    if (key.includes("xAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#xAxis-set-title-color",
          "xAxisSet",
          "x_title_color"
        );
        this.bindColpickMethods(
          "#xAxis-set-text-color",
          "xAxisSet",
          "x_text_color"
        );
      });
    }
    if (key.includes("yAxisSet")) {
      this.setState({}, () => {
        this.bindColpickMethods(
          "#yAxis-set-title-color",
          "yAxisSet",
          "y_title_color"
        );
        this.bindColpickMethods(
          "#yAxis-set-text-color",
          "yAxisSet",
          "y_text_color"
        );
      });
    }
  };

  bindColpickMethods = (type, obj_name, name) => {
    const obj = this.state;
    $(type).colpick({
      layout: "rgbhex",
      livePreview: true,
      color: obj[name],
      onSubmit: (hsb, hex, rgb, el) => {
        this.setState({
          [name]: "#" + hex
        });
        $(el).colpickHide();
      }
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      error,
      error2,
      select,
      select2,
      columns,
      columns2,
      submitTxt,
      fileState,
      fileState2,
      cloudFile,
      project_id,
      cloudFile2,
      dataSource,
      submitState,
      uploadState,
      dataSource2,
      downloadUrl,
      downloadUrl2,
      uploadState2,
      isFontweight,
      isFontweight2,
      plot_file_path,
      plot_file_path2,
      ...other
    } = this.state;
  };
  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path, plot_file_path2 } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    } else if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!plot_file_path2) {
      message.warning("请上传分组文件！");
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson(api.ipca, {
      data_file: plot_file_path,
      group_file: plot_file_path2,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            tab: 1,
            project_id: data.project_id
          });
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交绘图",
            submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "intPlanarPCA",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        message.error("提交失败！");
        this.setState({
          submitState: 0
        });
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    handleFetchPostJson(api.ipca_update, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {})
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      error2,
      select,
      select2,
      columns,
      columns2,
      submitTxt,
      fileState,
      fileState2,
      dataSource,
      dataSource2,
      uploadState,
      uploadState2,
      submitState,
      downloadUrl,
      downloadUrl2,
      isFontweight,
      isFontweight2,
      plot_file_path,
      plot_file_path2,

      topArr,
      iconArr,
      opacity,
      dotSize,
      topValue,
      lineShape,
      checkedAll,
      checkedArr,
      chartColor,
      bottomValue,
      placeholder,
      indeterminate,
      selectLeftArr,
      groupcheckedArr,
      selectLeftValue,
      selectRightValue,

      selectX,
      selectY,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      x_title,
      x_text_size,
      x_text_font,
      x_title_font,
      x_title_size,
      x_text_color,
      x_title_color,

      y_title,
      y_text_font,
      y_text_size,
      y_text_color,
      y_title_font,
      y_title_size,
      y_title_color
    } = this.state;

    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        const arr = [".txt", ".tsv", ".csv"];
        const strArr = file.name.split(".");
        if (strArr.length !== 2) {
          this.setState({
            error: "文件名格式不正确！"
          });
          return false;
        } else if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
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
      onError: () => {
        this.setState({
          error: "文件上传失败！"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(fetch.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(({ data }) => {
                  let stateObj = {};
                  let disappear = {};
                  if (data.code === 2000) {
                    let dataObj = columnsData(data);
                    stateObj = {
                      submitState: 0,
                      uploadState: true,
                      isFontweight: true,
                      plot_file_path2: "",
                      error: "文件上传成功",
                      // dataSource: dataObj.data,
                      // columns: dataObj.columns,
                      plot_file_path: data.file_save_path
                    };
                    disappear = {
                      error: "",
                      uploadState: false
                    };
                  } else {
                    stateObj = {
                      uploadState: false,
                      error: data.message || "文件格式有问题，请重新上传！"
                    };
                  }
                  this.setState(stateObj, () => {
                    if (data.code !== 2000) return;
                    timer = setTimeout(() => {
                      this.setState(disappear);
                    }, 3000);
                  });
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    const uploadProps2 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        const arr = [".txt", ".tsv", ".csv"];
        const strArr = file.name.split(".");
        if (strArr.length !== 2) {
          this.setState({
            error2: "文件名格式不正确！"
          });
          return false;
        } else if (arr.indexOf("." + strArr[strArr.length - 1]) === -1) {
          this.setState({
            error2: "文件格式不正确！"
          });
          return false;
        } else if (file.size / 1024 / 1024 > 2) {
          this.setState({
            error2: "文件最大不超过2M！"
          });
          return false;
        }
      },
      onError: () => {
        this.setState({
          error2: "文件上传失败"
        });
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(fetch.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(({ data }) => {
                  let stateObj = {};
                  let disappear = {};
                  if (data.code === 2000) {
                    let groupObj = columnsData(data);
                    stateObj = {
                      submitState: 0,
                      uploadState2: true,
                      isFontweight2: true,
                      error2: "文件上传成功",
                      // columns2: groupObj.columns,
                      // dataSource2: groupObj.data,
                      plot_file_path2: data.file_save_path
                    };
                    disappear = {
                      error2: "",
                      uploadState2: false
                    };
                  } else {
                    stateObj = {
                      uploadState2: false,
                      error2: data.message || "文件格式有问题，请重新上传！"
                    };
                  }
                  this.setState(stateObj, () => {
                    if (data.code !== 2000) return;
                    timer = setTimeout(() => {
                      this.setState(disappear);
                    }, 3000);
                  });
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="交互二维PCA图"
              helpTitle="查看帮助"
              helpBool={true}
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <div
                className="pc-img-box-svg"
                style={{
                  position: "absolute",
                  top: 40,
                  width: "100%",
                  height: "calc(100% - 40px)",
                  minHeight: 480,
                  overflow: "auto",
                  background: "red"
                }}
              ></div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            {/* 上传+表格+提交按钮 */}
            <Uploadfile
              tab={tab}
              error={error}
              select={select}
              columns={columns}
              data={dataSource}
              submitTxt={submitTxt}
              fileState={fileState}
              fileTab={this.fileTab}
              uploadState={uploadState}
              downloadUrl={downloadUrl}
              uploadProps={uploadProps}
              submitState={submitState}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              showUpload={this.showUpload}
              plot_file_path={plot_file_path}
              /*********** 
               这是分割线
                
                *************/
              error2={error2}
              select2={select2}
              columns2={columns2}
              data2={dataSource2}
              fileState2={fileState2}
              fileTab2={this.fileTab2}
              downloadUrl2={downloadUrl2}
              uploadState2={uploadState2}
              uploadProps2={uploadProps2}
              isFontweight2={isFontweight2}
              showUpload2={this.showUpload2}
              plot_file_path2={plot_file_path2}
            />

            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
                onChange={this.collapseChange}
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
              >
                <Panel
                  key="globalSet"
                  header={
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    selectValue={chartColor}
                    selectChange={value =>
                      this.selectChange(value, "chartColor")
                    }
                  />
                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={checkedArr}
                    checkedContainer={{
                      marginTop: 20,
                      marginLeft: 30,
                      marginBottom: 10
                    }}
                    checkedStyle={{
                      marginLeft: 13
                    }}
                    checkboxStyle={{
                      marginRight: 5,
                      marginBottom: 15
                    }}
                    checkboxChartChange={this.checkboxChartChange}
                  />

                  <CheckedGroup
                    labelName="显示分组"
                    checkedAll={checkedAll}
                    indeterminate={indeterminate}
                    checkedArr={groupcheckedArr}
                    checkedChange={this.checkedChange}
                    checkedWrapStyle={{ marginLeft: 13 }}
                    checkedAllChange={this.checkedAllChange}
                    checkedGroupStyle={{ marginBottom: 30, paddingLeft: 30 }}
                  />

                  <ShowGroupName
                    topArr={topArr}
                    labelName="显示名称"
                    topValue={topValue}
                    bottomValue={bottomValue}
                    placeholder={placeholder}
                    topChange={this.topChange}
                    bottomChange={this.bottomChange}
                    selectContainer={{ marginLeft: 13 }}
                    groupNameContainer={{ marginBottom: 30, paddingLeft: 30 }}
                  />

                  <ChartTypeComponent
                    iconArr={iconArr}
                    selectChart={this.selectChart}
                  />

                  <MultiSelectComponent
                    {...{
                      labelName: "点的形状",
                      selectRightArr: symbolArr,
                      selectLeftArr: selectLeftArr,
                      selectLeftValue: selectLeftValue,
                      selectRightValue: selectRightValue,
                      selectLeftChange: value =>
                        this.selectChange(value, "selectLeftValue"),
                      selectRightChange: value =>
                        this.selectChange(value, "selectRightValue"),
                      selectContainer: {
                        paddingLeft: 30,
                        margin: "15px 0"
                      },
                      selectStyle: {
                        marginLeft: 13
                      },
                      selectLeftStyle: {
                        fontWeight: "normal",
                        width: 140
                      },
                      selectRightStyle: {
                        fontWeight: "normal",
                        width: 68
                      }
                    }}
                  />
                  <SelectComponent
                    value={dotSize}
                    labelName="点的大小"
                    selectArr={symbolR}
                    selectBox={{
                      marginTop: 25
                    }}
                    labelNameStyle={{ marginRight: 13 }}
                    selectChange={value => this.selectChange(value, "dotSize")}
                  />

                  <LineStyleComponent
                    value={lineShape}
                    selectChange={value => this.selectChange(value, lineShape)}
                  />

                  <Transparency
                    {...{
                      min: 0,
                      max: 1,
                      step: 0.01,
                      value: opacity,
                      labelName: "透明度",
                      iconStyle: {
                        marginLeft: 27
                      },
                      sliderStyle: {
                        width: 203
                      },
                      transparencyStyle: {
                        marginTop: 25,
                        paddingLeft: 30
                      },
                      onChange: value => this.selectChange(value, "opacity")
                    }}
                  />
                </Panel>
                <Panel
                  key="paramsSet"
                  header={<TooltipComponent status={submitState} />}
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <SelectComponent
                    value={selectX}
                    labelName="X轴"
                    selectArr={xyTwoArr}
                    labelNameStyle={{ marginRight: 46 }}
                    selectChange={value => this.selectChange(value, "selectX")}
                  />
                  <SelectComponent
                    value={selectY}
                    labelName="Y轴"
                    selectArr={xyTwoArr}
                    selectBox={{ marginTop: 25 }}
                    labelNameStyle={{ marginRight: 46 }}
                    selectChange={value => this.selectChange(value, "selectY")}
                  />
                </Panel>
                <Panel
                  key="themeSet"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={main_title}
                    colorBg={main_title_color}
                    sizeValue={main_title_size}
                    familyValue={main_title_font}
                    colorClass="theme-set-title-color"
                    inputChange={e =>
                      this.inputChange(e.target.value, "main_title")
                    }
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "theme")
                    }
                  />
                </Panel>
                <Panel
                  key="xAxisSet"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={x_title}
                    colorBg={x_title_color}
                    sizeValue={x_title_size}
                    familyValue={x_title_font}
                    colorClass="xAxis-set-title-color"
                    inputChange={e =>
                      this.inputChange(e.target.value, "x_title")
                    }
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "xAxis", "title")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={x_text_color}
                    sizeValue={x_text_size}
                    familyValue={x_text_font}
                    colorClass="xAxis-set-text-color"
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "xAxis", "text")
                    }
                    themeBox={{
                      marginTop: 50
                    }}
                  />
                </Panel>
                <Panel
                  key="yAxisSet"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    inputValue={y_title}
                    colorBg={y_title_color}
                    sizeValue={y_title_size}
                    familyValue={y_title_font}
                    colorClass="yAxis-set-title-color"
                    inputChange={e =>
                      this.inputChange(e.target.value, "y_title")
                    }
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "yAxis", "title")
                    }
                  />
                  <ThemeSetRotateComponent
                    rotateHide={true}
                    colorBg={y_text_color}
                    sizeValue={y_text_size}
                    familyValue={y_text_font}
                    colorClass="yAxis-set-text-color"
                    selectChange={(value, type) =>
                      this.selectChange(value, type, "yAxis", "text")
                    }
                    themeBox={{
                      marginTop: 50
                    }}
                  />
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
