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
  CloudUpdateComponent
} from "./../common/plotCommon/PlotComponent";
import { InputAddonComponent } from "../common/analysisCommon/FormComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const tabEl = title => {
  return (
    <span>
      <IconFont icon="icon-g_form" style={{ marginRight: "5px" }} />
      {title}
    </span>
  );
};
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
    type: "aln_ratio",
    labelName: "比对率",
    placeholder: "取值范围[0, 1]"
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
    fileState: 0,
    select: false,
    submitState: 0,
    updateState: 2,
    downloadUrl: "",
    cloudFile: false,
    plot_file_path: "",
    previewBool: false,
    uploadState: false,
    isFontweight: false,
    submitTxt: "提交分析",
    updateTxt: "更新绘图",

    columns: [],
    reSet: false,
    loading: false,
    dataSource: [],
    searchValue: "",
    plainOptions: [],
    originalData: [],
    columns_backend: [],
    TabPaneArr: [
      {
        title: "注释结果表"
      },
      {
        title: "比对结果表"
      }
    ],

    identity: "60",
    gap_ratio: "0.1",
    aln_ratio: "0.7",
    evalue: "0.00001"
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

  // 本地上传
  localUpload = () => {};

  // 表格切换
  tabPaneFn = key => {
    this.setState(
      {
        reSet: true
      },
      () => {
        this.setState({
          reSet: false
        });
      }
    );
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
    } else if (index === 2) {
      this.setState({
        cloudFile: true
      });
      this.props.args.cloudFile(1);
    }
    this.setState({
      select: false,
      fileState: index
    });
  };

  // 图表调整
  inputFn = (value, type) => {
    console.log(value);
    console.log(type);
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
      updateTxt,
      downloadUrl,
      uploadState,
      submitState,
      updateState,
      isFontweight,
      plot_file_path,

      reSet,
      loading,
      columns,
      TabPaneArr,
      dataSource,
      plainOptions
    } = this.state;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            {/* 绘图标题 */}
            <CloudTitleComponent title="CARD数据库注释" />
            {/* 表格数据 */}
            <div className="plot-content-img-box">
              <Tabs defaultActiveKey="1" onChange={this.tabPaneFn}>
                {TabPaneArr.map((item, index) => (
                  <TabPane tab={tabEl(item.title)} key={item.title}>
                    <div style={{ position: "relative" }}>
                      <TableTitleComponent
                        reSet={reSet}
                        columns={columns}
                        title={item.title}
                        fileName={item.title}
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
                  </TabPane>
                ))}
              </Tabs>
            </div>
          </div>
          <div className="plot-content-item2">
            {/* 图表数据、图表调整头 */}
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
            {/* 文件上传 */}
            <FileUplaodComponent
              tab={tab}
              error={error}
              tableHide={true}
              tooltipTxt="1111"
              textarea={textarea}
              submitTxt={submitTxt}
              fileState={fileState}
              tooltipVisible={true}
              fileTab={this.fileTab}
              uploadState={uploadState}
              downloadUrl={downloadUrl}
              submitState={submitState}
              dataSourceTitle="数据预览"
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              customUpload={this.localUpload}
              plot_file_path={plot_file_path}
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
                  header={<TooltipComponent status={submitState} />}
                  // disabled={storageFn("token") && submitState ? false : true}
                >
                  {inputArr.map((item, index) => (
                    <InputAddonComponent
                      key={item.type}
                      defaulBool={true}
                      labelName={item.labelName}
                      placeholder={item.placeholder}
                      inputValue={this.state[item.type]}
                      onChange={e => this.inputFn(e.target.value, item.type)}
                      inputStyle={{
                        width: 242
                      }}
                      labelNameStyle={{
                        ...inputStyle,
                        marginRight: 25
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
