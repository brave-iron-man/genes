import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Input, message, Spin } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import store from "../../../redux/config/Store";
import { IconFont } from "../../common/IconFontComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  dataReorganization,
  checkBoxChangeMethod,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import processApi from "../../../fetch/processApi";
import { asvOtu_data } from "../../../utils/collapseData";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;

class AsvOtu extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      dataFile: "ASV",
      levelingDepth: "",
      downloadOptions: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      isImage: false,
      reSet: false,
      isSpin: false
    };
  }

  componentDidMount() {
    const param_data = store.getState().paramData.param_data;
    this.state.project_id = param_data ? param_data.project_id : "";
    let param = {
      project_id: param_data ? param_data.project_id : ""
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    handleFetchPostJson(processApi.asvOtuApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            downloadOptions: res.data.down_table,
            reSet: true
          },
          () => {
            this.setState({
              dataSource: originalResponse.data,
              reSet: false
            });
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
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

  downloadMoreFile = () => {
    this.setState({
      isSpin: true
    });
    handleFetchPostJson(processApi.downOtu, {
      project_id: this.state.project_id
    }).then(res => {
      if (res.data && res.data.code === 2000) {
        this.setState({
          isSpin: false
        });
        window.location.href = res.data.down_link;
      } else {
        this.setState({
          isSpin: false
        });
      }
    });
  };

  selectChange = value => {
    this.setState({
      dataFile: value
    });
  };

  inputChange = e => {
    this.setState({
      levelingDepth: e.target.value
    });
  };

  submitClick = () => {};

  render() {
    const {
      dataFile,
      dataSource,
      columns,
      plainOptions,
      isImage,
      downloadOptions,
      reSet,
      isSpin
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="ASV/OTU表抽平"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    结果统计图
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview">
                  {isImage && <DownloadComponent />}
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <img src="" alt="" />
                      </div>
                    ) : (
                      <div className="no-image-container">
                        <img
                          className="no-image"
                          src={require("../../../image/no_image.png")}
                        />
                        <div className="bottom-text">暂无图片</div>
                      </div>
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    结果统计表
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="ASV 丰度表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent columns={columns} dataSource={dataSource} />
                  <div style={{ position: "relative", top: "-100px" }}>
                    {!isSpin ? (
                      <a onClick={this.downloadMoreFile}>点击下载更多抽平表</a>
                    ) : (
                      <div>
                        <Spin />
                        <span
                          style={{
                            marginLeft: "10px",
                            color: "#1890ff",
                            fontSize: "12px"
                          }}
                        >
                          正在下载...
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={asvOtu_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  {/* <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">数据文件</span>
                      <Select defaultValue={dataFile}>
                        <Option value="ASV">ASV</Option>
                        <Option value="OTU">OTU</Option>
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">抽平深度</span>
                      <Input
                        defaultValue=""
                        className="default-input"
                        onChange={this.inputChange}
                      />
                    </div>
                  </div>
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  </div> */}
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                  >
                    <Panel
                      header="图表设置"
                      key="1"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="主标题设置"
                      key="2"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Y轴设置"
                      key="3"
                      style={customPanelStyle}
                    ></Panel>
                    <Panel
                      header="Z轴设置"
                      key="4"
                      style={customPanelStyle}
                    ></Panel>
                  </Collapse>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default AsvOtu;
