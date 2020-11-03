import React, { Component } from "react";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import UploadfileComponent from "../common/plotCommon/UploadfileComponent";
import {
  columnsData,
  storageFn,
  storageDel,
  colorPrefix
} from "../../utils/utils";
import { FileUplaodComponent } from "./../common/plotCommon/PlotComponent";
export default class VFDB extends Component {
  state = {
    tab: 0,
    error: "",
    textarea: "",
    fileState: 0,
    select: false,
    submitState: 0,
    downloadUrl: "",
    cloudFile: false,
    plot_file_path: "",
    previewBool: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析"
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
      textarea,
      fileState,
      submitTxt,
      downloadUrl,
      uploadState,
      submitState,
      isFontweight,
      plot_file_path
    } = this.state;
    const uploadProps = {};
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1"></div>
          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            <FileUplaodComponent
              tab={tab}
              error={error}
              tableHide={true}
              tooltipTxt="1111"
              textarea={textarea}
              submitTxt={submitTxt}
              fileState={fileState}
              tooltipVisible={true}
              uploadState={uploadState}
              downloadUrl={downloadUrl}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              plot_file_path={plot_file_path}
            />
          </div>
        </div>
      </div>
    );
  }
}
