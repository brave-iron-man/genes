import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";

import TableComponent from "../common/analysisCommon/TableComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  debounce,
  searchMethod,
  dataReorganization,
  removeColPickMethod,
  checkBoxChangeMethod
} from "../../utils/tableMethods";
import {
  storageFn,
  storageDel,
  colorPrefix,
  columnsData,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  FileUploadComponent,
  ChartColorsComponent,
  DecimalDigitsComponent,
  ThemeSetRotateComponent,
  MultiCheckedIconComponent
} from "./../common/plotCommon/PlotComponent";
import {
  valueArr,
  Transparency,
  InputAddonComponent,
  MultiCheckboxComponent
} from "../common/analysisCommon/FormComponent";
import {
  ItemListContainer,
  AdjustmentContainer
} from "../common/plotCommon/AdjustmentContainer";
import { handleFetchGet, handleFetchPostJson } from "../../request/request";
const { Panel } = Collapse;

export default class SankeyPlot extends Component {
  state = {
    tab: 0,
    error: "",
    submitState: 0,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析",

    columns: [],
    dataSource: [],

    nodeValue: 0,
    linkValue: 0,
    opacity: 0.3,
    lineOpacity: 0.5,
    iconArr: [
      {
        checked: false,
        title: "左右移动",
        icon: "icon-g_right_left1",
        iconActive: "icon-right_left1"
      },
      {
        checked: false,
        title: "上下移动",
        icon: "icon-g_up_down",
        iconActive: "icon-up_down1"
      }
    ],
    chartStyleArr: [
      {
        txt: "显示数值",
        checked: false
      },
      {
        txt: "显示标签",
        checked: false
      },
      {
        txt: "显示关联数",
        checked: false
      }
    ],
    chartColors: "first_color",

    main_title: "",
    main_title_size: "12",
    main_title_font: "Arial",
    main_title_color: "#000000",

    l_text_size: "12",
    l_title_size: "12",
    l_text_font: "Arial",
    l_title_font: "Arial",
    l_text_color: "#000000",
    l_title_color: "#000000"
  };

  componentDidMount() {}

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
            plot_file_path: data.file_save_path,
            textarea: data.show_data.join("")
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
      this.cardSample();
    }
  };

  // 提交分析
  submitImg = () => {
    const { submitState, plot_file_path } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (submitState) {
      return;
    }
    if (!this.submitUpdate()) return;
    this.setState({
      submitState: 1,
      submitTxt: "分析中..."
    });
    handleFetchPostJson(api.vfdb, {
      data_file: plot_file_path,
      plot_param: {
        ...this.paramsFn()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            tab: 1,
            updateState: 2,
            updateTitle: "",
            project_id: data.project_id
          });
          cloudPlotMsgSuccess(data.project_id);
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
              sessionStorage.setItem("vfd", JSON.stringify(this.state));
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
  updateFn = () => {};

  render() {
    const {
      tab,
      error,
      submitTxt,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path,

      columns,
      dataSource,

      iconArr,
      opacity,
      nodeValue,
      linkValue,
      lineOpacity,
      chartColors,
      chartStyleArr,

      main_title,
      main_title_font,
      main_title_size,
      main_title_color,

      l_text_size,
      l_title_size,
      l_text_font,
      l_title_font,
      l_text_color,
      l_title_color
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="VFDB数据库注释"
              resultTitle="查看结果"
              helpTitle="查看帮助"
              resultBool={true}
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
              acceptTypeArr={[".fas", ".fasta", ".faa"]}
            />
            {/* 图表调整 */}
            <AdjustmentContainer tab={tab}>
              <Collapse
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
                    labelName="图表颜色"
                    selectValue={chartColors}
                    selectChange={() => {}}
                    labelNameStyle={{
                      marginRight: 30
                    }}
                  />
                  <MultiCheckboxComponent
                    labelName="图表样式"
                    checkedArr={chartStyleArr}
                    checkboxChartChange={() => {}}
                    labelNameStyle={{
                      marginRight: 6,
                      marginLeft: 30
                    }}
                    checkboxStyle={{
                      marginBottom: 20
                    }}
                    checkedContainer={{
                      marginTop: 25
                    }}
                  />

                  <Transparency
                    value={opacity}
                    onChange={() => {}}
                    labelNameStyle={{
                      marginLeft: 30,
                      marginRight: 7,
                      fontFamily: "PingFang"
                    }}
                  />

                  <MultiCheckedIconComponent
                    iconArr={iconArr}
                    labelName="移动模式"
                    multiChange={() => {}}
                    mutiCheckedIconStyle={{
                      marginTop: 25,
                      marginBottom: 20
                    }}
                  />

                  <Transparency
                    value={lineOpacity}
                    labelName="线条疏密"
                    onChange={() => {}}
                    labelNameStyle={{
                      marginLeft: 30,
                      fontFamily: "PingFang"
                    }}
                    iconStyle={{
                      marginLeft: 30
                    }}
                  />

                  <DecimalDigitsComponent
                    nodeValue={nodeValue}
                    linkValue={linkValue}
                    labelName="小数位数"
                    inputChange={() => {}}
                    decimalContainerStyle={{
                      marginTop: 25
                    }}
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
                    inputChange={() => {}}
                    selectChange={() => {}}
                    //  inputChange={e =>
                    //    this.inputChange(e.target.value, "main_title")
                    //  }
                    //  selectChange={(value, type) =>
                    //    this.selectChange(value, type, "theme")
                    //  }
                  />
                </Panel>
                <Panel
                  key="labelSet"
                  header={
                    <TooltipComponent content="标签设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {/* <ThemeSetRotateComponent /> */}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}
