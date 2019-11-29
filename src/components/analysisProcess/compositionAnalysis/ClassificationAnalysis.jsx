import React, { Component } from "react";
import { Tabs, Icon, Select, Collapse, Input, Radio, message } from "antd";
import HeaderComponent from "../../common/analysisCommon/HeaderComponent";
import TableTitleComponent from "../../common/analysisCommon/TableTitleComponent";
import CollapseComponent from "../../common/analysisCommon/CollapseComponent";
import TableComponent from "../../common/analysisCommon/TableComponent";
import store from "../../../redux/config/Store";
import DownloadComponent from "../../common/analysisCommon/DownloadComponent";
import { IconFont } from "../../common/IconFontComponent";
import { customPanelStyle } from "../../../utils/utils";
import {
  checkBoxChangeMethod,
  dataReorganization,
  pagingMethod,
  searchMethod,
  debounce
} from "../../../utils/tableMethods";
import Zmage from "react-zmage";
import processApi from "../../../fetch/processApi";
import { handleFetchPostJson } from "../../../request/request";

const { TabPane } = Tabs;
const { Option } = Select;
const { Panel } = Collapse;

class ClassificationAnalysis extends Component {
  constructor(props) {
    super(props);
    this.state = {
      project_id: "",
      defaultCurrent: 1,
      current: 1,
      pageSize: 10,
      total: 0,
      radioValue: true,
      groupLevel: "grouped",
      classificationLevel: "phylum",
      downloadOptions: [],
      classificationLevelOption: [
        { name: "phylum", value: "phylum" },
        { name: "class", value: "class" },
        { name: "order", value: "order" },
        { name: "family", value: "family" },
        { name: "genus", value: "genus" }
      ],
      topData: "",
      collapseData: [
        {
          title: "功能简介",
          content:
            "通过对抽平后的ASV/OTU表格进行统计，获得每个样本中的微生物群落在各分类水平的具体组成表，并直观地展示不同样本各分类水平的分类单元数量。"
        },
        {
          title: "图表注解",
          content: {
            graphic_annotation:
              "横坐标依据样本名排列，纵坐标为门、纲、目、科、属、种六个水平各自含有的分类单元数。",
            table_notes: "无"
          }
        }
      ],
      searchValue: "",
      plainOptions: [],
      columns: [],
      dataSource: [],
      columns_backend: [],
      originalData: [],
      searchOriginalData: [],
      reSet: false,
      isImage: true,
      img_data: "",
      png_url: "",
      pdf_url: "",
      loading: false
    };
  }

  componentDidMount() {
    this.state.project_id = store.getState().paramData.param_data.project_id;
    let param = {
      project_id: store.getState().paramData.param_data.project_id,
      group_level: this.state.groupLevel,
      class_level: this.state.classificationLevel,
      trend: "_without_trend"
    };
    this.dataFromRequest(param, this.state.current, this.state.pageSize);
  }

  dataFromRequest = (param, current, pageSize) => {
    this.setState({
      loading: true
    });
    handleFetchPostJson(processApi.taxaSummarySet, param).then(res => {
      if (res.data && res.data.code === 2000) {
        let table_data = res.data.table.table_data || [];
        let originalResponse = dataReorganization(table_data);
        this.setState(
          {
            columns: originalResponse.columns,
            searchOriginalData: originalResponse.data,
            originalData: originalResponse.data,
            columns_backend: originalResponse.columns,
            plainOptions: originalResponse.plainOptions,
            total: originalResponse.data.length,
            img_data: res.data.img_data,
            png_url: res.data.png_url,
            pdf_url: res.data.pdf_url,
            downloadOptions: res.data.table.down_table,
            reSet: true,
            loading: false
          },
          () => {
            this.state.reSet = false;
          }
        );
        this.getData(originalResponse.data, current, pageSize);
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
    const arr = [];
    searchMethod(this.state.originalData, this.state.columns, value, arr);
    this.getData(arr, this.state.defaultCurrent, this.state.pageSize);
    this.setState({
      searchValue: value,
      searchOriginalData: arr
    });
  };

  getData = (data, current, pageSize) => {
    let response = pagingMethod(data, current, pageSize);
    this.setState({
      dataSource: response.dataSource,
      total: data.length,
      current: response.current,
      pageSize: response.pageSize
    });
  };

  onTableChange = (current, pageSize) => {
    this.getData(this.state.searchOriginalData, current, pageSize);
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

  radioChange = e => {
    this.setState({
      radioValue: e.target.value
    });
  };

  selectChange = (name, value) => {
    this.setState({
      [name]: value
    });
  };

  inputChange = e => {
    this.setState({
      topData: e.target.value
    });
  };

  submitClick = () => {
    let trend = this.state.radioValue ? "_without_trend" : "";
    let param = {
      project_id: this.state.project_id,
      group_level: this.state.groupLevel,
      class_level: this.state.classificationLevel,
      trend: trend
    };
    this.dataFromRequest(param, this.state.defaultCurrent, this.state.pageSize);
  };

  render() {
    const {
      classificationLevelOption,
      collapseData,
      radioValue,
      classificationLevel,
      groupLevel,
      current,
      pageSize,
      total,
      plainOptions,
      dataSource,
      columns,
      reSet,
      isImage,
      downloadOptions,
      img_data,
      png_url,
      pdf_url,
      loading
    } = this.state;

    return (
      <div className="analysis-container">
        <HeaderComponent
          firstTitle="物种组成分析"
          secondTitle="分类学组成分析"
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
                    title="各水平微生物分类单元数统计表"
                    plainOptions={plainOptions}
                    checkBoxChange={this.checkBoxChange}
                    searchChange={this.searchChangeDebounce}
                    reSet={reSet}
                    downloadOptions={downloadOptions}
                  />
                  <TableComponent
                    current={current}
                    total={total}
                    pageSize={pageSize}
                    columns={columns}
                    dataSource={dataSource}
                    onTableChange={this.onTableChange}
                    loading={loading}
                  />
                </div>
              </TabPane>
            </Tabs>
          </div>
          <div className="right-process-content">
            <Tabs defaultActiveKey="1" onChange={this.callback}>
              <TabPane tab="图表说明" key="1">
                <div className="right-process-overview">
                  <CollapseComponent collapseData={collapseData} />
                </div>
              </TabPane>
              <TabPane tab="分析设置" key="2">
                <div className="right-process-overview">
                  <div className="form-container">
                    <div className="element-detail">
                      <span className="form-content-label">分类水平</span>
                      <Select
                        value={classificationLevel}
                        onChange={value => {
                          this.selectChange("classificationLevel", value);
                        }}
                      >
                        {classificationLevelOption.map(item => {
                          return (
                            <Option value={item.value} key={item.value}>
                              {item.name}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                    <div className="element-detail">
                      <span className="form-content-label">分组水平</span>
                      <Select
                        value={groupLevel}
                        onChange={value =>
                          this.selectChange("groupLevel", value)
                        }
                      >
                        <Option value="grouped">grouped</Option>
                        <Option value="ungrouped">ungrouped</Option>
                      </Select>
                    </div>
                    {/* <div className="element-detail">
                      <span className="form-content-label input-label">
                        微生物丰度TOP
                      </span>
                      <Input
                        addonBefore="TOP"
                        defaultValue=""
                        onChange={this.inputChange}
                      />
                    </div> */}
                    <div className="element-detail">
                      <span className="form-content-label">添加趋势线</span>
                      <Radio.Group
                        value={radioValue}
                        onChange={this.radioChange}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                  <div className="button-container">
                    <div
                      className="form-content-button"
                      onClick={this.submitClick}
                    >
                      运行
                    </div>
                  </div>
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

export default ClassificationAnalysis;
