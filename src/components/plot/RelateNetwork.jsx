import React, { Component } from "react";
import { Tabs, Collapse, Icon, Tooltip } from "antd";

import TableComponent from "../common/analysisCommon/TableComponent";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import TableTitleComponent from "../common/analysisCommon/TableTitleComponent";
import { IconFont } from "../common/IconFontComponent";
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
  colorPrefix
} from "../../utils/utils";
import {
  TooltipComponent,
  CloudTitleComponent,
  FileUplaodComponent,
  CloudUpdateComponent,
  TableSubmitComponent,
  PureFileUploadComponent
} from "./../common/plotCommon/PlotComponent";
import { InputAddonComponent } from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";

const { Panel } = Collapse;

export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",
    columns: [],
    textarea: "",
    fileState: 0,
    select: false,
    dataSource: [],
    submitState: 0,
    updateState: 2,
    downloadUrl: "",
    cloudFile: false,
    plot_file_path: "",
    previewBool: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析",
    updateTxt: "更新绘图"
  };

  componentDidMount() {}

  componentDidUpdate() {
    // if (this.state.cloudFile && this.props.args.path) {
    //   this.setState(
    //     {
    //       cloudFile: false
    //     },
    //     () => {
    //       // this.barPlotYun(this.props.args.path);
    //     }
    //   );
    // }
  }

  // 示例文件接口
  sampleFn = () => {};

  // 右侧图表数据、图表调整
  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  // 显示隐藏上传文件下拉框
  showUpload = () => {
    const { select } = this.state;
    this.setState({
      select: !select,
      error: ""
    });
  };

  // 文件上传选择
  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(index);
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

  // 提交绘图
  submitImg = () => {
    const { submitState } = this.state;
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    } else if (submitState) {
      return false;
    }
    this.setState(
      {
        previewBool: true
      },
      () => {
        this.updateFn(true);
      }
    );
  };

  // 更新绘图
  updateFn = () => {};

  render() {
    const {
      tab,
      error,
      columns,
      textarea,
      fileState,
      submitTxt,
      updateTxt,
      dataSource,
      downloadUrl,
      uploadState,
      submitState,
      updateState,
      isFontweight,
      plot_file_path
    } = this.state;
    const uploadProps = {};
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent title="关系网络分析示例" />
            {/* 表格数据 */}
            <div className="plot-content-img-box"></div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <PureFileUploadComponent
              tab={tab}
              error={error}
              downloadUrl={downloadUrl}
              uploadState={uploadState}
              uploadSubtitle="数据文件*"
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
            />
            <PureFileUploadComponent
              tab={tab}
              error={error}
              uploadTitleHide={true}
              downloadUrl={downloadUrl}
              uploadState={uploadState}
              uploadSubtitle="分组文件*"
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
              fileUploadClass="file-upload-component-style--margin"
            />
            <TableSubmitComponent
              tab={tab}
              tooltipTxt="1111"
              columns={columns}
              textareaHide={true}
              tooltipVisible={true}
              submitTxt={submitTxt}
              dataSource={dataSource}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              fileUploadClass="file-upload-component-style--margin"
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
                    <TooltipComponent status={submitState} content="图表设置" />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
                <Panel
                  key="2"
                  header={<TooltipComponent status={submitState} />}
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
                <Panel
                  key="3"
                  header={
                    <TooltipComponent
                      status={submitState}
                      content="主标题设置"
                    />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
                <Panel
                  key="4"
                  header={
                    <TooltipComponent status={submitState} content="X轴设置" />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
                <Panel
                  key="5"
                  header={
                    <TooltipComponent status={submitState} content="Y轴设置" />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
                <Panel
                  key="6"
                  header={
                    <TooltipComponent status={submitState} content="图例设置" />
                  }
                  // disabled={storageFn("token") && submitState ? false : true}
                ></Panel>
              </Collapse>
            </AdjustmentContainer>
            {!!tab && (
              <CloudUpdateComponent
                updateTxt={updateTxt}
                updateState={updateState}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}
