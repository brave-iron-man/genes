import React, { Component } from "react";
import { Tabs, Icon, Collapse, Button, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import SelectedIcon from "../../common/analysisCommon/SelectedIconComponent";
import {
  SelectComponent,
  CheckboxComponent,
  RadioComponent,
  SelectAnalysisComponent
} from "../../common/analysisCommon/FormComponent";
import TitleModalComponent from "../../common/analysisCommon/TitleModalComponent";
import { customPanelStyle } from "../../../utils/utils";
import { IconFont } from "../../common/IconFontComponent";
import store from "../../../redux/config/Store";
import Zmage from "react-zmage";
import {
  checkBoxChangeMethod,
  searchMethod,
  dataReorganization,
  debounce
} from "../../../utils/tableMethods";
import $ from "jquery";
import { sequentialDenoising_data } from "../../../utils/collapseData";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Panel } = Collapse;
const iconSelectedArr = [
  { icon: "icon-gray_sequence_level", iconActive: "icon-sequence_level" },
  {
    icon: "icon-gray_sequence_vertical",
    iconActive: "icon-sequence_vertical"
  }
];

class SequentialDenoising extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableFile: "",
      downloadOptions: [],
      tableOptions: [],
      searchValue: "",
      plainOptions: [],
      columns: [],
      columns_backend: [],
      originalData: [],
      dataSource: [],
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      reSet: false,
      loading: false,
      selected: [true, false]
    };
  }

  componentDidMount() {
    let param = {
      project_id: store.getState().paramData.param_data.project_id
    };
    this.dataFromRequest(param);
  }

  dataFromRequest = param => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.sequentialDenoisingApi, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            reSet: true,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            tableOptions: res.data.select_content,
            tableFile: res.data.select_content[0],
            loading: false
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
        this.setState({
          loading: false
        });
      }
    });
  };

  searchChangeDebounce = debounce(value => {
    this.searchChange(value);
  });

  searchChange = value => {
    let arr = [];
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

  selectChange = value => {
    this.setState({
      tableFile: value
    });
  };

  callback = key => {
    if (key === "secondTab") {
      this.setState(
        {
          reSet: true
        },
        () => {
          this.state.reSet = false;
        }
      );
    }
  };

  selectClick = index => {
    const selected = this.state.selected;
    for (let i = 0; i < selected.length; i++) {
      if (i === index) {
        selected[i] = true;
      } else {
        selected[i] = false;
      }
    }
    this.setState({
      selected: selected,
      radioDisabled: index === 1 ? false : true
    });
  };

  collapseChange = () => {
    this.setState({}, () => {
      $("#color-button").colpick({
        layout: "rgbhex",
        livePreview: true,
        onSubmit: (hsb, hex, rgb, el) => {
          $(el).colpickHide();
        }
      });
    });
  };

  submitClick = () => {};

  render() {
    const {
      tableOptions,
      tableFile,
      columns,
      plainOptions,
      dataSource,
      isImage,
      downloadOptions,
      reSet,
      img_data,
      png_url,
      pdf_url,
      loading,
      selected
    } = this.state;
    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="序列处理分析"
          secondTitle="序列去噪或聚类"
        />
        <div className="analysis-process-content">
          <div className="left-process-content">
            <Tabs defaultActiveKey="firstTab" onChange={this.callback}>
              <TabPane
                tab={
                  <span>
                    <IconFont icon="icon-form" style={{ marginRight: "5px" }} />
                    序列去噪/聚类统计
                  </span>
                }
                key="firstTab"
              >
                <div className="project-overview left-process-overview">
                  <TableTitleComponent
                    title="每样本测序量统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    downloadOptions={downloadOptions}
                    reSet={reSet}
                  />
                  <TableComponent
                    columns={columns}
                    dataSource={dataSource}
                    loading={loading}
                  />
                </div>
              </TabPane>
              <TabPane
                tab={
                  <span>
                    <IconFont
                      icon="icon-image"
                      style={{ marginRight: "5px" }}
                    />
                    序列分布与统计图
                  </span>
                }
                key="secondTab"
              >
                <div className="project-overview">
                  {img_data !== "" && (
                    <DownloadComponent
                      png_url={png_url}
                      pdf_url={pdf_url}
                      reSet={reSet}
                    />
                  )}
                  <div className="image-container">
                    {isImage ? (
                      <div className="image">
                        <Zmage src={img_data} />
                      </div>
                    ) : (
                      <div>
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
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={sequentialDenoising_data} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <SelectAnalysisComponent
                      value={tableFile}
                      selectOptionsArr={tableOptions}
                      selectChange={this.selectChange}
                      labelName="表格文件"
                    />
                  </div>
                  <div className="button-container">
                    {tableOptions.length === 1 || tableOptions.length === 0 ? (
                      <Button disabled>运行</Button>
                    ) : (
                      <Button
                        className="form-content-button"
                        onClick={this.submitClick}
                      >
                        运行
                      </Button>
                    )}
                  </div>
                </div>
              </TabPane>
              <TabPane tab="图表调整" key="3">
                <div className="right-process-overview chart-adjustment-conatiner">
                  <Collapse
                    bordered={false}
                    defaultActiveKey={[]}
                    expandIcon={({ isActive }) => (
                      <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                    )}
                    onChange={this.collapseChange}
                  >
                    <Panel header="图表设置" key="1" style={customPanelStyle}>
                      <div className="chart-adjustment-detail">
                        <div className="adjustment-form-container">
                          <SelectComponent
                            selectOptionsArr={["Accent"]}
                            value="Accent"
                            labelName="图表颜色"
                          />

                          <div className="form-details">
                            <span className="form-label">图表类型</span>
                            <div className="form-element">
                              <SelectedIcon
                                selectClick={this.selectClick}
                                selected={selected}
                                iconSelectedArr={iconSelectedArr}
                              />
                            </div>
                          </div>

                          <CheckboxComponent
                            labelName="图表样式"
                            checkboxName="添加趋势线"
                          />

                          <RadioComponent
                            radioArr={[
                              { value: 1, name: "上" },
                              { value: 2, name: "下" },
                              { value: 3, name: "左" },
                              { value: 4, name: "右" }
                            ]}
                            value={1}
                            labelName="图注位置"
                          />

                          <SelectComponent
                            selectOptionsArr={["0.5"]}
                            value="0.5"
                            labelName="条形宽度"
                          />
                        </div>
                      </div>
                    </Panel>
                    <Panel header="主标题设置" key="2" style={customPanelStyle}>
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent modalTitle="文本样式" />
                      </div>
                    </Panel>
                    <Panel header="X轴设置" key="3" style={customPanelStyle}>
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent modalTitle="标题样式" />
                        <TitleModalComponent
                          modalTitle="标签样式"
                          type="tag"
                          isRotate={true}
                        />
                      </div>
                    </Panel>
                    <Panel header="Y轴设置" key="4" style={customPanelStyle}>
                      <div className="chart-adjustment-detail">
                        <TitleModalComponent modalTitle="标题样式" />
                        <TitleModalComponent modalTitle="标签样式" type="tag" />
                      </div>
                    </Panel>
                  </Collapse>
                  <div className="update-chart-container">
                    <div className="button-element">更新绘图</div>
                  </div>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </div>
      </div>
    );
  }
}

export default SequentialDenoising;
