import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";
import $ from "jquery";

import TableComponent from "../common/analysisCommon/TableComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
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
const { Panel } = Collapse;
let timer = null;
const xyTwoArr = ["PC1", "PC2"];
const xyThreeArr = ["PC1", "PC2", "PC3"];

export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",

    submitState: 0,
    updateState: 3,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析",
    updateTxt: "更新分析",
    updateTitle: "提交分析后才可以点击！",

    columns: [],
    dataSource: [],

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
    // if (sessionStorage.getItem("intPlanarPCA")) {
    //   this.setState({
    //     ...JSON.parse(sessionStorage.getItem("intPlanarPCA"))
    //   });
    // } else if (state && state.project_id) {
    //   this.cardPreview(state.project_id);
    // } else {
    //   this.cardSample();
    // }
    this.ipcaSample();
  }

  componentDidUpdate() {
    // if (this.state.cloudFile && this.props.args.path) {
    //   this.setState(
    //     {
    //       cloudFile: false
    //     },
    //     () => {
    //       this.boxFile(this.props.args.path);
    //     }
    //   );
    // }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("intPlanarPCA");
  }

  // 获取示例
  ipcaSample = () => {
    handleFetchGet(api.ipca_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          console.log(data);
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取示例数据失败！");
      });
  };

  // 示例文件接口
  cardSample = () => {
    handleFetchGet(api.vfdb_sample)
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            sample_path: data.input_demo.path
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  boxFile = path => {
    handleFetchPostJson(api.box_file, {
      path
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState(
            {
              uploadState: true,
              isFontweight: true,
              plot_file_path: path,
              error: "文件上传成功！"
            },
            () => {
              timer = setTimeout(() => {
                this.setState({
                  error: "",
                  uploadState: false
                });
              }, 3000);
            }
          );
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  cardPreview = id => {
    handleFetchPostJson(api.vfdb_preview, {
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

  // 本地上传
  localUpload = (type, data) => {
    if (type === "error") {
      this.setState({
        error: data
      });
    } else {
      if (data.code === 2000) {
        this.setState(
          {
            submitState: 0,
            uploadState: true,
            isFontweight: true,
            error: "文件上传成功！",
            plot_file_path: data.file_save_path
          },
          () => {
            timer = setTimeout(() => {
              this.setState({
                error: "",
                uploadState: false
              });
            }, 3000);
          }
        );
      } else {
        this.setState({
          error: data.message
        });
      }
    }
  };

  // 文件上传选择
  fileTab = index => {
    if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    } else if (index === 3) {
      // this.cardSample();
    }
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

  // 提交分析
  submitImg = () => {
    return;
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    }
    this.setState({
      submitState: 1,
      submitTxt: "分析中..."
    });
    handleFetchPostJson(api.vfdb, {
      data_file: plot_file_path,
      plot_param: {}
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            tab: 1,
            updateTitle: "",
            updateState: 2,
            project_id: data.project_id
          });
          message.success(
            `分析任务编号：${data.project_id}, 请稍后点击"查看结果"`
          );
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitTxt: "提交分析",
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

  render() {
    const {
      tab,
      error,
      columns,
      submitTxt,
      dataSource,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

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
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="VFDB数据库注释"
              helpTitle="查看帮助"
              helpBool={true}
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box"></div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              file_type="txt"
              columns={columns}
              textareaHide={true}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
              dataSource={dataSource}
              uploadState={uploadState}
              sample_path={sample_path}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              uploadCallback={this.localUpload}
              tooltipTxt="下框仅展示部分上传数据"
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
                    cocolorClass="yAxis-set-title-color"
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
