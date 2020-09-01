import React, { Component } from "react";
import { Tabs, Icon, Collapse, message, Tooltip } from "antd";
import Zmage from "react-zmage";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import { exonDEXSeq_data } from "../../../utils/collapseData";
import TableComponent from "../../common/analysisCommon/TableComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import TranscriptomeHeaderComponent from "../../common/analysisCommon/TranscriptomeHeaderComponent";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce,
  removeColPickMethod
} from "../../../utils/tableMethods";
import {
  ColpickComponent,
  MultiCheckboxComponent,
  SelectComponent,
  IconFoldComponent,
  valueArr,
  RadioWordwrap,
  SelectIconColumnComponent,
  SelectOwnComponent,
  AlternativeScheme,
  InputAddonComponent
} from "../../common/analysisCommon/FormComponent";
import { handleFetchPostJson } from "../../../request/request";
import api from "../../../fetch/transcriptome";
import {
  StorageReport,
  storageRequest
} from "../../common/analysisCommon/StorageReport";
const { TabPane } = Tabs;
const { Panel } = Collapse;
const long_chapter = "5_diffExp/5.9_exonDEXSeq";
const exportArr = [
  {
    value: "下载 png",
    type: "png"
  },
  {
    value: "下载 pdf",
    type: "pdf"
  }
];
class ExonSeq extends Component {
  constructor(props) {
    super(props);
    this.state = {
      img_data: "",
      activeKey: "1",
      columns_backend: [],
      plainOptions: [],
      originalData: [],
      dataSource: [],
      columns: [],
      reSet: false,
      loading: false,
      searchValue: "",
      isFold: false
    };
    this.project_id =
      store.getState().transcriptome.transcriptome_data &&
      store.getState().transcriptome.transcriptome_data.project_id;
  }

  componentDidMount() {
    this.exonDex();
  }

  // 获取数据
  exonDex = () => {
    handleFetchPostJson(api.exon_dex, {
      project_id: this.project_id
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          let table = dataReorganization(
            data.res.example_table.show_data || []
          );
          let downloadOptions = [
            {
              down_txt: "下载全部数据文件",
              down_format: "下载全部数据文件",
              down_url: data.res.gz_file.down_link
            }
          ];
          this.setState({
            downloadOptions,
            img_data: data.res.png.preview,
            columns: table.columns,
            originalData: table.data,
            dataSource: table.data,
            columns_backend: table.columns,
            plainOptions: table.plainOptions,
            downloadImg: data.res.gz_file.down_link
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });
  searchChange = value => {
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.setState({
      searchValue: value,
      dataSource: arr
    });
  };
  checkBoxChange = value => {
    const new_columns = [];
    const columns_backend = this.state.columns_backend;
    checkBoxChangeMethod(value, columns_backend, new_columns);
    this.setState(
      {
        columns: new_columns
      },
      () => {
        this.searchChange(this.state.searchValue);
      }
    );
  };
  foldCallBack = value => {
    this.setState({
      isFold: value
    });
  };
  storageButton = () => {
    const { img_data } = this.state;
    const params = {
      project_info: {
        project_id: this.project_id,
        record_id: "origin",
        chapter: long_chapter
      },
      analysis_type: "trans",
      args_info: img_data,
      method: "add_img"
    };
    storageRequest(params);
  };
  render() {
    const {
      plainOptions,
      columns,
      dataSource,
      reSet,
      loading,
      activeKey,
      isFold,
      downloadOptions,
      img_data,
      downloadImg
    } = this.state;
    return (
      <div className="analysis-container">
        <TranscriptomeHeaderComponent
          firstTitle="表达差异分析"
          secondTitle="外显子差异分析"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <StorageReport
              {...{
                storageButton: this.storageButton
              }}
            />
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    图(Figures)
                  </span>
                }
                key="firstTab"
              >
                <div
                  className="project-overview"
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%"
                  }}
                >
                  <Tooltip placement="bottom" title={"下载"}>
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        right: 0,
                        display: "flex",
                        width: 32,
                        height: 32,
                        justifyContent: "center",
                        alignItems: "center",
                        cursor: "pointer",
                        borderRadius: 2,
                        background: "rgb(240, 240, 240)"
                      }}
                      onClick={() => {
                        if (!downloadImg) {
                          message.error("图片不存在！");
                          return;
                        }
                        location.href = downloadImg;
                      }}
                    >
                      <IconFont icon="icon-download" />
                    </div>
                  </Tooltip>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "calc(100% - 52px)",
                      paddingTop: 52
                    }}
                  >
                    <Zmage src={img_data} style={{ width: "80%" }} />
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-g_form"
                      style={{ marginRight: "5px" }}
                    />
                    表(Tables)
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="外显子差异分析表(部分)"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    columns={columns}
                    dataSource={dataSource}
                    reSet={reSet}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <IconFoldComponent
              isFold={isFold}
              foldCallBack={this.foldCallBack}
            />
            <Tabs
              activeKey={this.state.activeKey}
              onChange={key => {
                this.setState({
                  activeKey: key
                });
              }}
            >
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent
                    collapseData={exonDEXSeq_data}
                    isTrans={true}
                  />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div style={{ color: "#ccc", textAlign: "center" }}>
                  暂无设置
                </div>
                {/* <div className="right-process-overview">
                  <div className="form-container"></div>
                </div>
                <div className="button-container">
                  <div
                    className="form-content-button"
                    // onClick={this.submitClick}
                  >
                    运行
                  </div>
                </div> */}
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <div style={{ color: "#ccc", textAlign: "center" }}>
                    暂无图表调整
                  </div>
                  {/* <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    // onChange={this.collapseChange}
                  >
                    <Panel
                      header="全局设置"
                      key="chartSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container"></div>
                      </div>
                    </Panel>
                    <Panel
                      header="主标题设置"
                      key="themeSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="X轴设置"
                      key="xAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="Y轴设置"
                      key="yAxisSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                    <Panel
                      header="图例设置"
                      key="legendSet"
                      style={customPanelStyle}
                    >
                      <div className="chart-adjustment-detail"></div>
                    </Panel>
                  </Collapse> */}
                </div>
                {/* <div
                  className="update-chart-container"
                  style={{ paddingBottom: "10px" }}
                >
                  {drawing ? (
                    <div className="button-element">
                      <Icon type="loading" /> 更新中
                    </div>
                  ) : (
                    <div className="button-element" onClick={this.updateChart}>
                      更新绘图
                    </div>
                  )}
                </div> */}
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}
export default ExonSeq;
