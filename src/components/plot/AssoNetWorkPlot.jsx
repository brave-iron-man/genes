import React, { Component } from "react";
import { Collapse, Icon, message } from "antd";
import Zmage from "react-zmage";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { storageFn, columnsData } from "../../utils/utils";
import {
  TooltipComponent,
  gradientColorsArr,
  CloudTitleComponent,
  CloudUpdateComponent,
  DownloadMenuComponent,
  ChartColorsOtherComponent
} from "./../common/plotCommon/PlotComponent";
import {
  RadioWordwrap,
  SelectOwnComponent,
  InputAddonComponent,
  MultiSelectComponent
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import { history } from "../../App";
const { Panel } = Collapse;
let timer = null;
const freRe = /^([1-9][0-9]?)$/;
const coeRe = /^((0\.?[1-9]?)|[1])$/;
const pvaRe = /^((0(\.[0-9]{0,2})?)|[1])$/;
const topRe = /^(([1-9][0-9]?)|100)$/;
const nodRe = /^([1-9]|10)$/;
const fontFamilyArr = ["sans", "serif", "mono"];
const fontSizeArr = [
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
const downloadArr = [
  {
    type: "png",
    txt: "下载 PNG 图片"
  },
  {
    type: "pdf",
    txt: "下载 PDF 文件"
  },
  {
    type: "tsv",
    txt: "下载 TSV 文件"
  },
  {
    type: "gml",
    txt: "下载 GML 文件"
  }
];

export default class AssoNetWorkPlot extends Component {
  state = {
    tab: 0,
    columns: [],
    columns2: [],
    submitState: 0,
    updateState: 3,
    dataSource: [],
    dataSource2: [],
    plot_file_path: "",
    plot_file_path2: "",
    updateTxt: "更新分析",
    updateTitle: "提交分析后才可以点击！",

    project_id: "",
    networkImage: "",
    downloadUrlObj: {},

    edge_color: "BrBG",
    node_color: "AAAS",

    freq_num: "5",
    top_num: "100",
    node_size: "5",
    edge_width: "5",
    coef_cutoff: "0.6",
    pval_cutoff: "0.05",
    qval_cutoff: "1",
    node_anno: "module",
    corr_coef: "spearman",

    show_label: true,
    node_text_size: "12",
    node_text_font: "sans",

    legend_pos: "right",
    legend_text_size: "12",
    legend_text_font: "sans"
  };

  componentDidMount() {
    const { state } = this.props.location;
    if (state && state.project_id) {
      this.sampleFn("preview");
      this.resultPreview(state.project_id);
      this.setState({
        project_id: state.project_id
      });
    } else if (sessionStorage.getItem("assoNetWorkPlot")) {
      this.setState({
        ...JSON.parse(sessionStorage.getItem("assoNetWorkPlot"))
      });
    } else {
      this.sampleFn("default");
    }
  }

  componentWillUnmount() {
    clearTimeout(timer);
    sessionStorage.removeItem("assoNetWorkPlot");
  }

  // 获取示例
  sampleFn = type => {
    handleFetchGet(cloudApi.AssoNetWorkPlot)
      .then(({ data }) => {
        let stateObj = {};
        if (data.code === 2000) {
          const dataObj = columnsData(data.data);
          const groupObj = columnsData({ show_data: data.group.show_group });
          if (type === "preview") {
            return;
          } else if (type === "data") {
            stateObj = {
              columns: dataObj.columns,
              dataSource: dataObj.data,
              plot_file_path: data.data.data_path
            };
          } else if (type === "group") {
            stateObj = {
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              plot_file_path2: data.group.group_path
            };
          } else {
            stateObj = {
              columns: dataObj.columns,
              dataSource: dataObj.data,
              columns2: groupObj.columns,
              dataSource2: groupObj.data,
              downloadUrlObj: data.result_data,
              plot_file_path: data.data.data_path,
              plot_file_path2: data.group.group_path,
              networkImage:
                data.result_data.png.preview +
                "?timestamp=" +
                new Date().getTime()
            };
          }
          stateObj.submitState = 0;
        } else {
          if (type === "preview") {
            message.error(data.message);
            return;
          }
          stateObj = {};
        }
        this.setState(stateObj);
      })
      .catch(err => {
        message.error("获取示例数据失败！");
      });
  };

  // 结果预览
  resultPreview = id => {
    handleFetchGet(`${cloudApi.AssoNetWorkPlot}/${id}`)
      .then(({ data }) => {
        if (data.code === 2000) {
          const dataObj = columnsData(data.data_file);
          const groupObj = columnsData(data.group_data);
          this.setState({
            tab: 1,
            submitState: 1,
            updateTitle: "",
            ...data.param_data,
            columns: dataObj.columns,
            dataSource: dataObj.data,
            columns2: groupObj.columns,
            dataSource2: groupObj.data,
            plot_file_path: data.data_file.path,
            plot_file_path2: data.group_data.path,
            downloadUrlObj: data.result_data,
            networkImage:
              data.result_data.png.preview +
              "?timestamp=" +
              new Date().getTime()
          });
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

  selectChange = (value, type) => {
    this.setState({
      [type]: value
    });
  };

  inputChange = (value, type) => {
    if (type === "freq_num") {
      if (value.length && !freRe.test(value)) return;
    } else if (type === "coef_cutoff") {
      if (value.length && !coeRe.test(value)) return;
    } else if (type === "pval_cutoff" || type === "qval_cutoff") {
      if (value.length && !pvaRe.test(value)) return;
    } else if (type === "top_num") {
      if (value.length && !topRe.test(value)) return;
    } else if (type === "node_size" || type === "edge_width") {
      if (value.length && !nodRe.test(value)) return;
    }
    this.setState({
      [type]: value
    });
  };

  // 保存参数
  saveArg = () => {
    const {
      tab,
      columns,
      columns2,
      updateTxt,
      project_id,
      dataSource,
      updateState,
      submitState,
      dataSource2,
      updateTitle,
      networkImage,
      downloadUrlObj,
      plot_file_path,
      plot_file_path2,
      ...other
    } = this.state;
    return other;
  };

  downloadButton = type => {
    const { downloadUrlObj } = this.state;
    if (downloadUrlObj[type] && downloadUrlObj[type].down_url) {
      location.href = downloadUrlObj[type].down_url;
    } else {
      message.warning("暂无数据！");
    }
  };

  chartParams = () => {
    const {
      freq_num,
      coef_cutoff,
      pval_cutoff,
      qval_cutoff,
      top_num,
      node_size,
      edge_width
    } = this.state;
    if (!freq_num) {
      message.warning("数据过滤不能为空！");
      return true;
    } else if (!(freq_num >= 5 && freq_num <= 20)) {
      message.warning("请输入正确的数据过滤！");
      return true;
    } else if (!coef_cutoff.length) {
      message.warning("相似度阈值不能为空！");
      return true;
    } else if (!pval_cutoff.length) {
      message.warning("P显著性水平不能为空！");
      return true;
    } else if (!qval_cutoff.length) {
      message.warning("Q显著性水平不能为空！");
      return true;
    } else if (!top_num.length) {
      message.warning("丰度数目不能为空！");
      return true;
    } else if (top_num < 2) {
      message.warning("请输入正确的丰度数目！");
      return true;
    } else if (!node_size.length) {
      message.warning("节点大小不能为空！");
      return true;
    } else if (!edge_width.length) {
      message.warning("线条宽度不能为空！");
      return true;
    }
  };

  // 提交分析
  submitImg = () => {
    const { plot_file_path, plot_file_path2 } = this.state;
    if (!plot_file_path) {
      message.warning("请上传数据文件！");
      return;
    } else if (!plot_file_path2) {
      message.warning("请上传分组文件！");
      return;
    } else if (this.chartParams()) return;
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.AssoNetWorkPlot, {
      data_file: plot_file_path,
      group_file: plot_file_path2,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            tab: 1,
            updateState: 2,
            updateTitle: "",
            project_id: data.project_id,
            downloadUrlObj: data.plot_data,
            networkImage:
              data.plot_data.png.preview + "?timestamp=" + new Date().getTime()
          };
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            submitState: data.code === 2000 ? 1 : 0
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "assoNetWorkPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        this.setState({
          submitState: 0
        });
        message.error("提交失败！");
      });
  };

  // 更新
  updateFn = () => {
    const { project_id } = this.state;
    if (this.chartParams()) return;
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.AssoNetWorkPlot, {
      project_id: project_id,
      plot_param: this.saveArg()
    })
      .then(({ data }) => {
        let obj = {};
        if (data.code === 2000) {
          history.replace(location.pathname);
          obj = {
            downloadUrlObj: data.plot_data,
            networkImage:
              data.plot_data.png.preview + "?timestamp=" + new Date().getTime()
          };
        } else {
          message.error(data.message);
        }
        this.setState(
          {
            ...obj,
            updateState: 2,
            updateTxt: "更新分析"
          },
          () => {
            if (data.code === 2000) {
              sessionStorage.setItem(
                "assoNetWorkPlot",
                JSON.stringify(this.state)
              );
            }
          }
        );
      })
      .catch(err => {
        message.error("更新失败！");
      });
  };

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn("default");
    } else {
      this.setState({
        submitState: 0,
        [`dataSource${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path
      });
    }
  };

  render() {
    const {
      tab,
      columns,
      columns2,
      updateTxt,
      dataSource,
      updateState,
      dataSource2,
      updateTitle,
      submitState,
      plot_file_path,
      plot_file_path2,

      networkImage,

      node_color,
      edge_color,

      top_num,
      freq_num,
      node_size,
      node_anno,
      corr_coef,
      edge_width,
      coef_cutoff,
      pval_cutoff,
      qval_cutoff,

      show_label,
      node_text_size,
      node_text_font,

      legend_pos,
      legend_text_size,
      legend_text_font
    } = this.state;

    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            {/* 绘图标题 */}
            <CloudTitleComponent
              title="关联网络分析"
              helpTitle="查看帮助"
              helpBool={true}
            />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <DownloadMenuComponent
                downloadStyle={{
                  top: 10,
                  right: 15
                }}
                downloadArr={downloadArr}
                downloadButton={this.downloadButton}
              />
              <Zmage src={networkImage} style={{ width: "100%" }} />
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "分组文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={dataSource}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={dataSource2}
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
                  key="chartSet"
                  header={
                    <TooltipComponent content="图表设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <ChartColorsOtherComponent
                    selectValue={node_color}
                    selectChange={value =>
                      this.selectChange(value, "node_color")
                    }
                    labelNameStyle={{
                      marginRight: 30,
                      whiteSpace: "nowrap"
                    }}
                  />
                  <ChartColorsOtherComponent
                    selectValue={edge_color}
                    selectArr={gradientColorsArr}
                    chartColorsBox={{ marginTop: 25 }}
                    selectChange={value =>
                      this.selectChange(value, "edge_color")
                    }
                    labelNameStyle={{
                      marginRight: 30,
                      whiteSpace: "nowrap"
                    }}
                  />
                </Panel>
                <Panel
                  key="paramsSet"
                  header={<TooltipComponent status={submitState} />}
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <InputAddonComponent
                    labelName="数据过滤"
                    inputValue={freq_num}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 30
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认值5，取值范围5-20"
                    onChange={e => this.inputChange(e.target.value, "freq_num")}
                  />

                  <SelectOwnComponent
                    labelName="相关系数"
                    selectValue={corr_coef}
                    selectArr={["spearman", "pearson"]}
                    selectChange={value =>
                      this.selectChange(value, "corr_coef")
                    }
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    selectStyle={{
                      width: 242,
                      marginLeft: 30
                    }}
                    selectBoxStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                  />

                  <InputAddonComponent
                    labelName="相似度阈值"
                    inputValue={coef_cutoff}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 15
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认值0.6，取值范围0-1"
                    onChange={e =>
                      this.inputChange(e.target.value, "coef_cutoff")
                    }
                  />

                  <InputAddonComponent
                    labelName="P显著性水平"
                    inputValue={pval_cutoff}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 6
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认值0.05，取值范围0-1"
                    onChange={e =>
                      this.inputChange(e.target.value, "pval_cutoff")
                    }
                  />

                  <InputAddonComponent
                    labelName="Q显著性水平"
                    inputValue={qval_cutoff}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 4
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认值0.05，取值范围0-1"
                    onChange={e =>
                      this.inputChange(e.target.value, "qval_cutoff")
                    }
                  />

                  <InputAddonComponent
                    labelName="丰度数目"
                    inputValue={top_num}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 30
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认100 ，取值范围2-100"
                    onChange={e => this.inputChange(e.target.value, "top_num")}
                  />

                  <RadioWordwrap
                    value={node_anno}
                    labelName="注释方式"
                    radioArr={[
                      { name: "模块", value: "module" },
                      { name: "分组", value: "group" }
                    ]}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    radioGroupStyle={{
                      marginLeft: 29
                    }}
                    radioStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    radioChange={value => this.selectChange(value, "node_anno")}
                  />

                  <InputAddonComponent
                    labelName="节点大小"
                    inputValue={node_size}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 30
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    placeholder="默认值5，取值范围1-10"
                    onChange={e =>
                      this.inputChange(e.target.value, "node_size")
                    }
                  />

                  <InputAddonComponent
                    labelName="线条宽度"
                    inputValue={edge_width}
                    labelNameStyle={{
                      fontSize: 14,
                      whiteSpace: "nowrap",
                      fontFamily: "PingFang"
                    }}
                    inputStyle={{
                      width: 242,
                      marginLeft: 30
                    }}
                    inputAddonStyle={{
                      paddingLeft: 30
                    }}
                    placeholder="默认值5，取值范围1-10"
                    onChange={e =>
                      this.inputChange(e.target.value, "edge_width")
                    }
                  />
                </Panel>
                <Panel
                  key="nodeSet"
                  header={
                    <TooltipComponent content="节点标签" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <RadioWordwrap
                    value={show_label}
                    labelName="节点名"
                    radioArr={[
                      { name: "显示", value: true },
                      { name: "隐藏", value: false }
                    ]}
                    labelNameStyle={{
                      fontSize: 14,
                      fontFamily: "PingFang"
                    }}
                    radioGroupStyle={{
                      marginLeft: 44
                    }}
                    radioStyle={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    radioChange={value =>
                      this.selectChange(value, "show_label")
                    }
                  />

                  <MultiSelectComponent
                    labelName="字体"
                    selectRightArr={fontSizeArr}
                    selectLeftArr={fontFamilyArr}
                    selectLeftValue={node_text_font}
                    selectRightValue={node_text_size}
                    labelNameStyle={{
                      fontSize: 14,
                      fontFamily: "PingFang"
                    }}
                    selectStyle={{
                      marginLeft: 58
                    }}
                    selectContainer={{
                      paddingLeft: 30
                    }}
                    selectLeftChange={value =>
                      this.selectChange(value, "node_text_font")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "node_text_size")
                    }
                  />
                </Panel>
                <Panel
                  key="legendSet"
                  header={
                    <TooltipComponent content="图例设置" status={submitState} />
                  }
                  disabled={storageFn("token") && submitState ? false : true}
                >
                  <MultiSelectComponent
                    labelName="字体"
                    selectRightArr={fontSizeArr}
                    selectLeftArr={fontFamilyArr}
                    selectLeftValue={legend_text_font}
                    selectRightValue={legend_text_size}
                    labelNameStyle={{
                      fontSize: 14,
                      fontFamily: "PingFang"
                    }}
                    selectStyle={{
                      marginLeft: 58
                    }}
                    selectContainer={{
                      paddingLeft: 30,
                      marginBottom: 25
                    }}
                    selectLeftChange={value =>
                      this.selectChange(value, "legend_text_font")
                    }
                    selectRightChange={value =>
                      this.selectChange(value, "legend_text_size")
                    }
                  />

                  <RadioWordwrap
                    value={legend_pos}
                    labelName="位置"
                    radioArr={[
                      { name: "上", value: "top" },
                      { name: "下", value: "bottom" },
                      { name: "右", value: "right" }
                    ]}
                    labelNameStyle={{
                      fontSize: 14,
                      fontFamily: "PingFang"
                    }}
                    radioGroupStyle={{
                      marginLeft: 58
                    }}
                    radioStyle={{
                      paddingLeft: 30
                    }}
                    radioChange={value =>
                      this.selectChange(value, "legend_pos")
                    }
                  />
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
