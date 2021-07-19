import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip, message } from "antd";

import TableComponent from "../common/analysisCommon/TableComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../utils/tableMethods";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix,
  cloudPlotMsgSuccess
} from "../../utils/utils";
import {
  TooltipComponent,
  CloudTitleComponent,
  FileUploadComponent,
  CloudUpdateComponent
} from "./../common/plotCommon/PlotComponent";
import { InputAddonComponent } from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import { history } from "../../App";
import api from "../../fetch/cloudPlot";
const aRe = /^(0|(0\.[0-9]?)|1)$/;
const iRe = /^(0|([1-9][0-9]?)|100)$/;
const eRe =
  /^(0|(0\.[0-9]{0,6})|[1-9][0-9]{0,2}\.[0-9]{0,6}|[1-9][0-9]{0,2}|1000)$/;
const { Panel } = Collapse;
let timer = null;

const inputStyle = {
  fontSize: 14,
  marginLeft: 30,
  fontFamily: "PingFang",
  color: "rgba(0, 0, 0, 0.6)"
};

const inputArr = [
  {
    type: "evalue",
    labelName: "期望值",
    placeholder: "取值范围[0, 1000]"
  },
  {
    type: "identity",
    labelName: "一致性",
    placeholder: "取值范围[0, 100]"
  },
  {
    type: "gap_ratio",
    labelName: "缺口率",
    placeholder: "取值范围[0, 1]"
  }
];
export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",
    textarea: "",
    submitState: 0,
    updateState: 3,
    sample_path: "",
    cloudFile: false,
    plot_file_path: "",
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析",
    updateTxt: "更新分析",
    updateTitle: "您还未提交绘图，不可点击！",

    columns: [],
    reSet: false,
    loading: false,
    dataSource: [],
    searchValue: "",
    plainOptions: [],
    originalData: [],
    columns_backend: [],

    project_id: "",
    identity: "45",
    gap_ratio: "0.1",
    evalue: "0.000001"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.resultPreview(state.project_id);
      this.sampleFn("preview");
    } else if (sessionStorage.getItem("nr")) {
      this.setState({
        ...JSON.parse(sessionStorage.getItem("nr"))
      });
    } else {
      this.sampleFn("default");
    }
  }

  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false
        },
        () => {
          this.cloudFileFn(this.props.args.path);
        }
      );
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("nr");
  }

  // 示例文件接口
  sampleFn = type => {
    this.setState({
      loading: true
    });
    handleFetchGet(api.swiss_sample)
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          if (type !== "preview") {
            const tableObj = dataReorganization(data.output_demo);
            obj = {
              reSet: true,
              submitState: 0,
              columns: tableObj.columns,
              dataSource: tableObj.data,
              originalData: tableObj.data,
              columns_backend: tableObj.columns,
              plainOptions: tableObj.plainOptions,
              plot_file_path: data.input_demo.path,
              textarea: data.input_demo.show_data.join("")
            };
          }
          obj.sample_path = data.input_demo.path;
        } else {
          message.error(data.message);
        }
        obj.loading = false;
        this.setState(obj, () => {
          this.setState({
            reSet: false
          });
        });
      })
      .catch(err => {
        this.setState({
          loading: false
        });
        message.error("获取数据失败！");
      });
  };

  // 云端接口
  cloudFileFn = path => {
    handleFetchPostJson(api.box_file, {
      path
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState(
            {
              submitState: 0,
              uploadState: true,
              isFontweight: true,
              plot_file_path: path,
              error: "文件上传成功！",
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
          message.error(data.message);
        }
      })
      .catch(err => {
        message.error("获取失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(api.swiss_preview, {
      project_id: id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          const tableObj = dataReorganization(data.plot_data);
          this.setState({
            tab: 1,
            reSet: true,
            ...data.param_data,
            columns: tableObj.columns,
            dataSource: tableObj.data,
            originalData: tableObj.data,
            columns_backend: tableObj.columns,
            plainOptions: tableObj.plainOptions,
            plot_file_path: data.data_file.path,
            textarea: data.data_file.show_data.join("")
          });
        } else {
          message.error(data.message);
        }
        this.setState({
          submitState: 2,
          updateState: 2,
          loading: false,
          project_id: id
        });
      })
      .catch(err => {
        this.setState({
          loading: false
        });
        message.error("获取失败！");
      });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
    let { originalData, columns } = this.state;
    searchMethod(originalData, columns, value, arr);
    this.setState({
      dataSource: arr,
      searchValue: value
    });
  };

  checkBoxChange = value => {
    const new_columns = [];
    const { searchValue } = this.state;
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(searchValue);
      }
    );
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
            textarea: data.show_data.join(""),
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
      this.sampleFn("default");
    }
  };

  // 图表调整
  inputFn = (type, value) => {
    if (type === "evalue") {
      if (value.length && !eRe.test(value)) return;
    } else if (type === "identity") {
      if (value.length && !iRe.test(value)) return;
    } else if (type === "gap_ratio") {
      if (value.length && !aRe.test(value)) return;
    }
    this.setState({
      [type]: value
    });
  };

  submitUpdate = () => {
    const { evalue, identity, gap_ratio } = this.state;
    if (!evalue) {
      message.warning("期望值不能为空！");
      return false;
    } else if (!identity) {
      message.warning("一致性不能为空！");
      return false;
    } else if (!gap_ratio) {
      message.warning("缺口率不能为空！");
      return false;
    }
    return true;
  };

  // 参数处理
  paramsFn = () => {
    const { evalue, identity, gap_ratio } = this.state;

    return {
      identity,
      evalue:
        evalue.charAt(evalue.length - 1) === "."
          ? evalue.substr(0, evalue.length - 1)
          : evalue,
      gap_ratio:
        gap_ratio.charAt(gap_ratio.length - 1) === "."
          ? gap_ratio.substr(0, gap_ratio.length - 1)
          : gap_ratio
    };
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
    handleFetchPostJson(api.swissprot, {
      data_file: plot_file_path,
      plot_param: {
        ...this.paramsFn()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          this.setState({
            // tab: 1,
            updateState: 3,
            project_id: data.project_id,
            updateTitle: "项目运行成功后方可点击！"
          });
          cloudPlotMsgSuccess(data.project_id);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            submitState: 0,
            submitTxt: "提交分析"
            // submitState: data.code === 2000 ? 2 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("nr", JSON.stringify(this.state));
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

  // 更新分析
  updateFn = () => {
    const { project_id, updateState } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return;
    } else if (updateState !== 2) return;
    if (!this.submitUpdate()) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(api.swissprot, {
      project_id,
      plot_param: {
        ...this.paramsFn()
      }
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          history.replace(location.pathname);
          cloudPlotMsgSuccess(data.project_id);
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            updateState: 2,
            updateTxt: "更新分析"
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem("nr", JSON.stringify(this.state));
            }
          }
        );
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  render() {
    const {
      tab,
      error,
      textarea,
      submitTxt,
      updateTxt,
      updateTitle,
      sample_path,
      uploadState,
      submitState,
      updateState,
      isFontweight,
      plot_file_path,

      reSet,
      loading,
      columns,
      dataSource,
      plainOptions
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="SwissProt数据库注释"
              resultTitle="查看结果"
              helpTitle="查看帮助"
              resultBool={true}
              helpBool={true}
            />
            {/* 表格数据 */}
            <div
              className="plot-content-img-box"
              style={{
                paddingTop: 45
              }}
            >
              <div style={{ position: "relative" }}>
                <TableTitleComponent
                  reSet={reSet}
                  columns={columns}
                  title="注释结果表"
                  fileName="注释结果表"
                  dataSource={dataSource}
                  plainOptions={plainOptions}
                  checkBoxChange={this.checkBoxChange}
                  searchChange={this.searchChangeDebounce}
                />
                <TableComponent
                  loading={loading}
                  columns={columns}
                  dataSource={dataSource}
                />
              </div>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUploadComponent
              tab={tab}
              error={error}
              file_type="txt"
              tableHide={true}
              textarea={textarea}
              submitTxt={submitTxt}
              tooltipVisible={true}
              fileTab={this.fileTab}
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
                  key="1"
                  header={
                    <TooltipComponent
                      title={updateTitle}
                      status={submitState}
                    />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  {inputArr.map((item, index) => (
                    <InputAddonComponent
                      key={item.type}
                      labelName={item.labelName}
                      placeholder={item.placeholder}
                      inputValue={this.state[item.type]}
                      onChange={e => this.inputFn(item.type, e.target.value)}
                      inputStyle={{
                        width: 242
                      }}
                      labelNameStyle={{
                        ...inputStyle,
                        marginRight: 25,
                        whiteSpace: "nowrap"
                      }}
                      inputAddonStyle={{
                        marginBottom: index === inputArr.length - 1 ? 0 : 20
                      }}
                    />
                  ))}
                </Panel>
              </Collapse>
            </AdjustmentContainer>
            {!!tab && (
              <CloudUpdateComponent
                title={updateTitle}
                updateTxt={updateTxt}
                updateState={updateState}
                updateImg={this.updateFn}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
