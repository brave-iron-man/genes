import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";

import TableComponent from "../common/analysisCommon/TableComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import { IconFont } from "../common/IconFontComponent";
import {
  storageFn,
  storageDel,
  colorPrefix,
  columnsData
} from "../../utils/utils";
import {
  SelectComponent,
  TooltipComponent,
  ThemeSetComponent,
  CloudTitleComponent,
  FileUplaodComponent,
  ChartColorsComponent,
  ThemeSetRotateComponent
} from "./../common/plotCommon/PlotComponent";
import {
  valueArr,
  InputAddonComponent,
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

export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",
    selectX: "",
    selectY: "",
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
    dataSource: []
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
  selectChange = (value, type) => {
    console.log(value);
  };

  // 输入框
  inputChange = () => {};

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
      selectX,
      selectY,
      columns,
      submitTxt,
      dataSource,
      sample_path,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path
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
            <FileUplaodComponent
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
                className="chart-adjust-collapse-style"
                expandIcon={({ isActive }) => (
                  <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                )}
              >
                <Panel
                  key="1"
                  header={
                    <TooltipComponent content="全局设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsComponent
                    selectChange={value => {
                      console.log(value);
                    }}
                  />
                  {/* <MultiCheckboxComponent /> */}
                </Panel>
                <Panel
                  key="2"
                  header={<TooltipComponent status={submitState} />}
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <SelectComponent
                    value={selectX}
                    labelName="X轴为"
                    selectArr={[
                      { name: "dd", value: "11" },
                      { name: "bb", value: "22" }
                    ]}
                    selectChange={value => this.selectChange(value, "selectX")}
                  />
                  <SelectComponent
                    value={selectY}
                    labelName="Y轴为"
                    selectArr={[
                      { name: "dd", value: "11" },
                      { name: "bb", value: "22" }
                    ]}
                    selectBox={{ marginTop: 25 }}
                    selectChange={value => this.selectChange(value, "selectY")}
                  />
                </Panel>
                <Panel
                  key="3"
                  header={
                    <TooltipComponent
                      content="主标题设置"
                      status={submitState}
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    colorBg="#000"
                    inputValue="dd"
                    sizeArr={["10", "11"]}
                    familyArr={["微软雅黑"]}
                    inputChange={e => {
                      console.log(e.target.value);
                    }}
                    selectChange={(value, type) => {
                      console.log(value);
                    }}
                  />
                </Panel>
                <Panel
                  key="4"
                  header={
                    <TooltipComponent content="X轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    colorBg="#000"
                    inputValue="dd"
                    sizeArr={["10", "11"]}
                    familyArr={["微软雅黑"]}
                    inputChange={e => {
                      console.log(e.target.value);
                    }}
                    selectChange={(value, type) => {
                      console.log(value);
                    }}
                  />
                  <ThemeSetRotateComponent
                    colorBg="#000"
                    sizeArr={["10", "11"]}
                    familyArr={["微软雅黑"]}
                    rotateArr={["22", "33"]}
                    inputChange={e => {
                      console.log(e.target.value);
                    }}
                    selectChange={(value, type) => {
                      console.log(value);
                    }}
                    themeBox={{
                      marginTop: 50
                    }}
                  />
                </Panel>
                <Panel
                  key="5"
                  header={
                    <TooltipComponent content="Y轴设置" status={submitState} />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  <ThemeSetComponent
                    colorBg="#000"
                    inputValue="dd"
                    sizeArr={["10", "11"]}
                    familyArr={["微软雅黑"]}
                    inputChange={e => {
                      console.log(e.target.value);
                    }}
                    selectChange={(value, type) => {
                      console.log(value);
                    }}
                  />
                  <ThemeSetRotateComponent
                    colorBg="#000"
                    sizeArr={["10", "11"]}
                    familyArr={["微软雅黑"]}
                    rotateArr={["22", "33"]}
                    inputChange={e => {
                      console.log(e.target.value);
                    }}
                    selectChange={(value, type) => {
                      console.log(value);
                    }}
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
